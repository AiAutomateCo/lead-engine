import { CALL_LIST, FOLLOW_UP_TEXT } from "@/lib/callList";
import CallListClient from "./CallListClient";

export const metadata = {
  title: "Call list | AutomateCo",
  robots: { index: false, follow: false },
};

export default function CallListPage() {
  return <CallListClient list={CALL_LIST} template={FOLLOW_UP_TEXT} />;
}
