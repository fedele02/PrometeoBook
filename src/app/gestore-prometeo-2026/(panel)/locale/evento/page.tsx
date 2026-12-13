import { redirect } from "next/navigation";
import { ADMIN_PATH } from "@/lib/pwa";

/** The old single-event page: bookmarks and the installed app still point here. */
export default function OldEventPage() {
  redirect(`${ADMIN_PATH}/locale/eventi`);
}
