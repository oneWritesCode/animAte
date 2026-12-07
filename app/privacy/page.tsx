import { redirect } from "next/navigation";

// The footer used to point at /privacy; keep old links working.
export default function PrivacyRedirect() {
  redirect("/privacy-policy");
}
