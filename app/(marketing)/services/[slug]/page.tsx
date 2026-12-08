import type { Metadata } from "next";
import ServiceDetailPageView, {
  getServiceDetailMetadata,
} from "@/components/pages/ServiceDetailPageView";
import { serviceSlugs } from "@/lib/services-data";

export function generateStaticParams() {
  return serviceSlugs.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return getServiceDetailMetadata(params.slug, null);
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  return <ServiceDetailPageView slug={params.slug} region={null} />;
}
