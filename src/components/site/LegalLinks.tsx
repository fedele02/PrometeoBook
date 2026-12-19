"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LEGAL_PATH } from "@/components/legal/LegalLayout";
import { CookiePreferencesButton } from "./CookieConsent";

/** Footer links to the notices, in the language of the page being read. */
export function LegalLinks() {
  const lang = usePathname().startsWith("/en") ? "en" : "it";
  return (
    <>
      <Link href={LEGAL_PATH.privacy[lang]} className="py-2 hover:text-cream">
        Privacy
      </Link>
      <Link href={LEGAL_PATH.cookie[lang]} className="py-2 hover:text-cream">
        Cookie
      </Link>
      <Link href={LEGAL_PATH.terms[lang]} className="py-2 hover:text-cream">
        {lang === "it" ? "Condizioni di prenotazione" : "Booking terms"}
      </Link>
      <CookiePreferencesButton />
    </>
  );
}
