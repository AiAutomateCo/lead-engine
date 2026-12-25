// Turns an HTML file into a finished PNG or MP4.
//
//   node marketing/studio/render.mjs <file.html> --out ad.png  [--size 1080x1350]
//   node marketing/studio/render.mjs <file.html> --out reel.mp4 [--size 1080x1920] [--audio voice.wav] [--fps 30] [--crf 18] [--guides]
//
// Links starting with / in the HTML point at the top of this repository.
// --crf sets the file size of a video: a higher number is a smaller file.
// --guides draws the areas the app covers on a Reels ad, for checking only.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const fail = (message) => { console.error(message); process.exit(1); };

const file = args[0] && path.resolve(args[0]);
const out = opt("out") && path.resolve(opt("out"));
if (!file || !out) fail("Usage: node marketing/studio/render.mjs <file.html> --out <file.png|file.mp4> [--size 1080x1350]");
if (!existsSync(file)) fail(`No such file: ${file}`);
if (path.relative(root, file).startsWith("..")) fail("The HTML file must be inside this repository.");
const video = out.endsWith(".mp4");
if (!video && !out.endsWith(".png")) fail("--out must end in .png or .mp4");
const [width, height] = opt("size", video ? "1080x1920" : "1080x1350").split("x").map(Number);
const fps = Number(opt("fps", 30));
const audio = opt("audio") && path.resolve(opt("audio"));
if (audio && !existsSync(audio)) fail(`No such file: ${audio}`);

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  fail("Playwright is missing. Install it once: npm install --no-save playwright && npx playwright install chromium");
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4" };
const server = createServer(async (req, res) => {
  const wanted = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  try {
    if (!wanted.startsWith(root + path.sep)) throw 0;
    const body = await readFile(wanted);
    res.writeHead(200, { "Content-Type": TYPES[path.extname(wanted)] || "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0, "127.0.0.1");
await new Promise((ready) => server.once("listening", ready));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
const problems = [];
page.on("pageerror", (e) => problems.push(e.message));
page.on("response", (r) => r.status() >= 400 && problems.push(`Missing file: ${new URL(r.url()).pathname}`));

const url = `http://127.0.0.1:${server.address().port}/${path.relative(root, file).split(path.sep).map(encodeURIComponent).join("/")}?render`;
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
if (args.includes("--guides")) {
  await page.addStyleTag({ content: "html::after{content:'';position:fixed;inset:0;z-index:9999;pointer-events:none;border:solid rgba(255,0,80,.35);border-width:14vh 6vw 35vh}" });
}
await mkdir(path.dirname(out), { recursive: true });

if (problems.length) fail(`Not rendered:\n- ${problems.join("\n- ")}`);
if (!video) {
  await page.screenshot({ path: out });
} else {
  const seconds = Number(opt("seconds", await page.evaluate(() => window.DURATION)));
  if (!(seconds > 0)) fail("How long is it? Load studio.js in the page, or pass --seconds.");
  const frames = Math.round(seconds * fps);
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
    ...(audio ? ["-i", audio, "-af", "loudnorm=I=-16:TP=-1.5,apad", "-c:a", "aac", "-b:a", "192k", "-ar", "48000"] : []),
    "-t", String(frames / fps), "-c:v", "libx264", "-preset", "medium", "-crf", opt("crf", "18"), "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => {
    ffmpeg.on("error", () => no(new Error("ffmpeg is missing. Install it first.")));
    ffmpeg.on("close", (code) => (code ? no(new Error(`ffmpeg stopped with code ${code}`)) : ok()));
  });
  done.catch((e) => fail(e.message));
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.seek?.(t), i / fps);
    const shot = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!ffmpeg.stdin.write(shot)) await new Promise((ok) => ffmpeg.stdin.once("drain", ok));
    if (problems.length) fail(`Stopped at ${(i / fps).toFixed(1)}s:\n- ${problems.join("\n- ")}`);
  }
  ffmpeg.stdin.end();
  await done;
  console.log(`${seconds.toFixed(1)} seconds, ${audio ? "with" : "NO"} sound`);
}
await browser.close();
server.close();
console.log(`Saved ${path.relative(process.cwd(), out)} (${width}x${height})`);
