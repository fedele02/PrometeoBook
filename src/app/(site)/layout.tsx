import { getPublicContent } from "@/lib/data";
import { romeNow } from "@/lib/time";
import { MotionProvider } from "@/components/motion/Reveal";
import { EventPopup } from "@/components/event/EventPopup";
import { CookieConsent } from "@/components/site/CookieConsent";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { SiteHeader } from "@/components/site/SiteHeader";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getPublicContent();
  const booking = settings.booking.enabled;
  // events that can still be on (not over, with a poster): the browser keeps the ones live today, in Rome time
  const today = romeNow().date;
  const events = settings.events.filter((e) => e.enabled && e.image_url !== "" && e.to >= today);

  return (
    <MotionProvider>
      {/* first in the page, so keyboards and screen readers meet it before anything else */}
      <CookieConsent />
      <SiteHeader
        bookingEnabled={booking}
        announcement={settings.announcement.enabled ? settings.announcement.text : ""}
        events={events.filter((e) => e.bar)}
        phone={settings.phone}
        address={`${settings.address}, ${settings.city}`}
      />
      <main>{children}</main>
      {events.some((e) => e.popup) && <EventPopup events={events.filter((e) => e.popup)} bookingEnabled={booking} />}
      <Footer settings={settings} />
      <MobileBar phone={settings.phone} bookingEnabled={booking} />
    </MotionProvider>
  );
}
