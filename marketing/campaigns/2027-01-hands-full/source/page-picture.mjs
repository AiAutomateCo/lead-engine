// Makes page/hands-full.jpg and email/top.jpg: the ad's picture with its ringing "Example call" and no other words, cropped square for /hvac and wide for the email.
//   node marketing/campaigns/2027-01-hands-full/source/page-picture.mjs
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const campaign = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(campaign, "../../..");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1.5 });
await page.route("**/*", (r) => r.fulfill({ path: path.join(root, new URL(r.request().url()).pathname) }));
await page.goto(`http://repo.local/${path.relative(root, campaign)}/ad.html`, { waitUntil: "networkidle" });
await page.addStyleTag({ content: "body > :not(.scene-pic, .phone, .eg) { display: none !important; }" });
await page.locator(".scene-pic").evaluate((img) => { img.src = "scene-big.jpg"; return img.decode(); });
await page.addStyleTag({ content: ".eg { right: 212px !important; top: 850px !important; }" });      // inside both crops
await page.screenshot({ path: path.join(campaign, "page/hands-full.jpg"), type: "jpeg", quality: 82, clip: { x: 80, y: 368, width: 820, height: 820 } });
await page.screenshot({ path: path.join(campaign, "email/top.jpg"), type: "jpeg", quality: 82, clip: { x: 0, y: 440, width: 1080, height: 648 } });
await browser.close();
