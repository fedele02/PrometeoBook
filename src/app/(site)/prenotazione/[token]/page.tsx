import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicContent, repo } from "@/lib/data";
import { GuestBookingSection } from "@/components/booking/GuestBookingSection";

export const metadata: Metadata = {
  title: "La tua prenotazione",
  robots: { index: false, follow: false },
};

/** The guest's private page by its long secret: the booking summary and links sent before the short ones (/p/<code>). */
export default async function GuestBookingPage({ params, searchParams }: PageProps<"/prenotazione/[token]">) {
  const { token } = await params;
  // back from the Stripe payment page
  const pay = (await searchParams).pagamento;
  const [{ settings }, booking] = await Promise.all([getPublicContent(), repo().getBookingByToken(token)]);
  if (!booking) notFound();
  return <GuestBookingSection booking={booking} settings={settings} payReturn={pay === "ok" || pay === "annullato" ? pay : null} />;
}
