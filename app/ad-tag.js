// Which ad someone came from: the utm_content tag on the link they tapped, like /hvac?utm_content=hands-a.
// Both forms read it when they're sent. app/api/lead/route.js cleans it.
export function adTag() {
  return new URLSearchParams(window.location.search).get("utm_content") || "";
}
