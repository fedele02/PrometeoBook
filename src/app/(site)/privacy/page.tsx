import type { Metadata } from "next";
import { PrivacyNotice } from "@/components/legal/PrivacyNotice";

export const metadata: Metadata = {
  title: "Privacy",
  robots: { index: false },
  alternates: { languages: { it: "/privacy", en: "/en/privacy" } },
};

export default function Page() {
  return <PrivacyNotice lang="it" />;
}
