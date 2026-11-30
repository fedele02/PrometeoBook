import { getPublicContent } from "@/lib/data";
import { MotionProvider } from "@/components/motion/Reveal";
import { EventPopup } from "@/components/event/EventPopup";
import { CookieConsent } from "@/components/site/CookieConsent";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { SiteHeader } from "@/components/site/SiteHeader";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getPublicContent();
  const booking = settings.booking.enabled;
  const event = settings.event.enabled && settings.event.image_url ? settings.event : null;

  return (
    <MotionProvider>
      {/* first in the page, so keyboards and screen readers meet it before anything else */}
      <CookieConsent />
      <SiteHeader
        bookingEnabled={booking}
        announcement={settings.announcement.enabled ? settings.announcement.text : ""}
        event={event?.bar ? event : null}
        phone={settings.phone}
        address={`${settings.address}, ${settings.city}`}
      />
      <main>{children}</main>
      {event && <EventPopup event={event} bookingEnabled={booking} />}
      <Footer settings={settings} />
      <MobileBar phone={settings.phone} bookingEnabled={booking} />
    </MotionProvider>
  );
}
