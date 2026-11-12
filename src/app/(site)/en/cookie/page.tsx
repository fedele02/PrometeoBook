import type { Metadata } from "next";
import { CookieNotice } from "@/components/legal/CookieNotice";

export const metadata: Metadata = {
  title: "Cookies",
  robots: { index: false },
  alternates: { languages: { it: "/cookie", en: "/en/cookie" } },
};

export default function Page() {
  return <CookieNotice lang="en" />;
}
