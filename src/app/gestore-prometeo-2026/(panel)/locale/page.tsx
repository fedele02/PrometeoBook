import { requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/data";
import { isWebhookConfigured, isWhatsappConfigured, whatsappFrom } from "@/lib/whatsapp";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Locale e orari" };

export default async function SettingsPage() {
  // every page checks the login itself: a layout is not guaranteed to run with the page
  await requireAdmin();
  const settings = await repo().getSettings();
  return <SettingsForm initial={settings} whatsapp={{ configured: isWhatsappConfigured(), webhook: isWebhookConfigured(), from: whatsappFrom() }} />;
}
