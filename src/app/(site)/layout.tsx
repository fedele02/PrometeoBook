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

  return (
    <MotionProvider>
      {/* first in the page, so keyboards and screen readers meet it before anything else */}
      <CookieConsent />
      <SiteHeader
        bookingEnabled={booking}
        announcement={settings.announcement.enabled ? settings.announcement.text : ""}
        phone={settings.phone}
        address={`${settings.address}, ${settings.city}`}
      />
      <main>{children}</main>
      {settings.event.enabled && settings.event.image_url && <EventPopup event={settings.event} bookingEnabled={booking} />}
      <Footer settings={settings} />
      <MobileBar phone={settings.phone} bookingEnabled={booking} />
    </MotionProvider>
  );
}
