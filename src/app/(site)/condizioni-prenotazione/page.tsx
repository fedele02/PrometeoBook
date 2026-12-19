import type { Metadata } from "next";
import { TermsNotice } from "@/components/legal/TermsNotice";

export const metadata: Metadata = {
  title: "Condizioni di prenotazione",
  robots: { index: false },
  alternates: { languages: { it: "/condizioni-prenotazione", en: "/en/booking-terms" } },
};

export default function Page() {
  return <TermsNotice lang="it" />;
}
