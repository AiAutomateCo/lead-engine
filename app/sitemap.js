import { SITE_URL } from "./site-url";

// The list of pages Google reads, at /sitemap.xml. Add new public pages here.
export default function sitemap() {
  return ["/", "/hvac"].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
