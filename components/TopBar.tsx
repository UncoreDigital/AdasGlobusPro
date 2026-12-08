import TopBarClient from "@/components/TopBarClient";
import { getSettings } from "@/lib/settings";
import { site } from "@/lib/site";

/**
 * Utility strip above the header.
 *
 * Reads the admin-overridable phone number on the server and passes it to
 * `TopBarClient` so the displayed North American office, market label and
 * quick-switch control track the active country route.
 */
export default async function TopBar() {
  const settings = await getSettings();
  const phone = settings.phone ?? site.phone;

  return <TopBarClient phone={phone} />;
}
