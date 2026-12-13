import { repo } from "@/lib/data";
import { romeNow } from "@/lib/time";
import { EventManager } from "@/components/admin/EventManager";

export const metadata = { title: "Eventi" };

export default async function EventsPage() {
  const settings = await repo().getSettings();
  return <EventManager initial={settings.events} settings={settings} today={romeNow().date} />;
}
