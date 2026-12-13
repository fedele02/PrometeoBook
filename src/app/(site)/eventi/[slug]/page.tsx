import { EventPage, eventMetadata } from "@/components/event/EventPage";

export async function generateMetadata({ params }: PageProps<"/eventi/[slug]">) {
  return eventMetadata((await params).slug, "it");
}

export default async function EventoPage({ params }: PageProps<"/eventi/[slug]">) {
  return <EventPage slug={(await params).slug} lang="it" />;
}
