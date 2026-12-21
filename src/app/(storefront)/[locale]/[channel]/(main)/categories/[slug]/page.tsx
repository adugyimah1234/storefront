import { redirect } from "next/navigation";
import { buildStorefrontPath } from "@/lib/storefront-path";

export default async function CategoryRedirect({
	params,
}: {
	params: Promise<{ locale: string; channel: string; slug: string }>;
}) {
	const { locale, channel, slug } = await params;
	const query = new URLSearchParams({ category: slug });
	redirect(`${buildStorefrontPath(locale, channel, "/products")}?${query.toString()}`);
}
