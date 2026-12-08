import TopBarClient from "@/components/TopBarClient";
import { getSettings } from "@/lib/settings";

/**
 * Utility strip above the header.
 *
 * Reads any admin-overridable phone number on the server and passes it to
 * `TopBarClient` so the displayed line, North American office, market label
 * and quick-switch control track the active country route.
 */
export default async function TopBar() {
  const settings = await getSettings();

  return <TopBarClient overridePhone={settings.phone} />;
}
