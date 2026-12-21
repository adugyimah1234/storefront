import { redirect } from "next/navigation";
import { buildStorefrontPath } from "@/lib/storefront-path";

export default async function SearchRedirect({
	params,
	searchParams,
}: {
	params: Promise<{ locale: string; channel: string }>;
	searchParams: Promise<{ query?: string | string[] }>;
}) {
	const [{ locale, channel }, filters] = await Promise.all([params, searchParams]);
	const query = Array.isArray(filters.query) ? filters.query[0] : filters.query;
	const destination = buildStorefrontPath(locale, channel, "/products");
	if (!query?.trim()) redirect(destination);

	const search = new URLSearchParams({ q: query.trim().slice(0, 120) });
	redirect(`${destination}?${search.toString()}`);
}
