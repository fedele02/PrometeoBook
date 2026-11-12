import { repo } from "@/lib/data";
import { romeNow } from "@/lib/time";
import { EventManager } from "@/components/admin/EventManager";

export const metadata = { title: "Evento in evidenza" };

export default async function EventPage() {
  const settings = await repo().getSettings();
  return <EventManager initial={settings.event} today={romeNow().date} />;
}
