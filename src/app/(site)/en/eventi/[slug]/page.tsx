import { EventPage, eventMetadata } from "@/components/event/EventPage";

export async function generateMetadata({ params }: PageProps<"/en/eventi/[slug]">) {
  return eventMetadata((await params).slug, "en");
}

export default async function EnglishEventPage({ params }: PageProps<"/en/eventi/[slug]">) {
  return <EventPage slug={(await params).slug} lang="en" />;
}
