import { getStaticStorefrontChannelSlugs } from "@/config/channels";

/**
 * Channel slugs exposed in this storefront (routes, cache invalidation, selector filter).
 * KNB route channels are configuration, not backend/Saleor channel records.
 */
export async function getStorefrontChannelSlugs(): Promise<string[]> {
	return getStaticStorefrontChannelSlugs();
}
