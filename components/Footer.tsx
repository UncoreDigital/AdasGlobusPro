import FooterClient from "@/components/FooterClient";
import { getSettings } from "@/lib/settings";

export default async function Footer() {
  const settings = await getSettings();

  return <FooterClient overridePhone={settings.phone} />;
}
