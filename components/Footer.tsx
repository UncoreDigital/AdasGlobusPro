import FooterClient from "@/components/FooterClient";
import { figure, getSettings } from "@/lib/settings";
import { site } from "@/lib/site";

export default async function Footer() {
  const settings = await getSettings();
  const phone = settings.phone ?? site.phone;

  return <FooterClient phone={phone} formattedPhone={figure(phone)} />;
}
