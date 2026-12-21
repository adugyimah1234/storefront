import "server-only";

import { cookies } from "next/headers";
import { KnbApiError, getCart } from "@/lib/knb-api";

const CART_COOKIE = "knb_cart";

export async function currentKnbCart() {
	const token = (await cookies()).get(CART_COOKIE)?.value;
	if (!token) return { cart: null, expired: false };

	try {
		return { cart: await getCart(token), expired: false };
	} catch (error) {
		if (error instanceof KnbApiError && error.status === 422) {
			return { cart: null, expired: true };
		}
		throw error;
	}
}
