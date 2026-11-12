import type { Metadata } from "next";
import { CookieNotice } from "@/components/legal/CookieNotice";

export const metadata: Metadata = {
  title: "Cookie",
  robots: { index: false },
  alternates: { languages: { it: "/cookie", en: "/en/cookie" } },
};

export default function Page() {
  return <CookieNotice lang="it" />;
}
