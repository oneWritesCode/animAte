import type { Metadata } from "next";
import SubmitForm from "@/components/community/SubmitForm";

export const metadata: Metadata = {
  title: "Post your animation · animAte",
  robots: { index: false },
};

export default function SubmitPage() {
  return <SubmitForm />;
}
