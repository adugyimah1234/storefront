"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { KnbApiError, knbRequest } from "@/lib/knb-api";

const CART_COOKIE = "knb_cart";
const ORDER_COOKIE = "knb_last_order";

export type CheckoutActionState = {
	error?: string;
	trackingToken?: string;
	rates?: ShippingRate[];
	customer?: { name: string; email: string; phone: string };
	paymentProvider?: PaymentProvider;
};

export type PaymentProvider = {
	id: number;
	name: string;
	driver: string;
	fee_disclosure: string;
};

export type ShippingRate = {
	zone_rate_id: number;
	zone: string | null;
	code: string;
	name: string;
	fee: string;
	estimated_days: string;
};

async function cartToken(create: boolean): Promise<string | null> {
	const cookieStore = await cookies();
	const existing = cookieStore.get(CART_COOKIE)?.value;
	if (existing && !create) return existing;
	if (existing) {
		try {
			await knbRequest("store/v1/cart", { headers: cartHeaders(existing) });
			return existing;
		} catch (error) {
			if (!(error instanceof KnbApiError) || error.status !== 422) throw error;
			cookieStore.delete(CART_COOKIE);
		}
	}
	if (!create) return null;

	const result = await knbRequest<unknown>("store/v1/cart");
	const token = result.headers.get("X-Cart-Token");
	if (!token) {
		throw new Error("KNB API created a cart without returning its cart token.");
	}
	cookieStore.set(CART_COOKIE, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: 60 * 60 * 24 * 30,
	});

	return token;
}

function cartHeaders(token: string): Record<string, string> {
	return { "X-Cart-Token": token };
}

export async function addToCart(formData: FormData): Promise<void> {
	const productId = Number(formData.get("product_id"));
	const variantId = formData.get("variant_id");
	const quantity = Number(formData.get("quantity") ?? 1);
	const parsedVariantId = variantId ? Number(variantId) : null;
	if (!Number.isInteger(productId) || productId < 1 || !Number.isFinite(quantity) || quantity <= 0) {
		throw new Error("Choose a valid product and quantity.");
	}
	if (parsedVariantId !== null && (!Number.isInteger(parsedVariantId) || parsedVariantId < 1)) {
		throw new Error("Choose a valid product option.");
	}

	const token = await cartToken(true);
	if (!token) throw new Error("Unable to create the shopping cart.");

	await knbRequest("store/v1/cart/items", {
		method: "POST",
		headers: cartHeaders(token),
		body: {
			product_id: productId,
			...(parsedVariantId ? { product_variant_id: parsedVariantId } : {}),
			quantity,
		},
	});
	refresh();
}

export async function updateCartItem(formData: FormData): Promise<void> {
	const itemId = Number(formData.get("item_id"));
	const quantity = Number(formData.get("quantity"));
	const token = await cartToken(false);
	if (!token) throw new Error("Your shopping cart is no longer available.");
	if (!Number.isInteger(itemId) || itemId < 1 || !Number.isFinite(quantity) || quantity <= 0) {
		throw new Error("Enter a valid item quantity.");
	}

	await knbRequest(`store/v1/cart/items/${itemId}`, {
		method: "PUT",
		headers: cartHeaders(token),
		body: { quantity },
	});
	refresh();
}

export async function removeCartItem(formData: FormData): Promise<void> {
	const itemId = Number(formData.get("item_id"));
	const token = await cartToken(false);
	if (!token) throw new Error("Your shopping cart is no longer available.");
	if (!Number.isInteger(itemId) || itemId < 1) throw new Error("Choose a valid cart item.");

	await knbRequest(`store/v1/cart/items/${itemId}`, {
		method: "DELETE",
		headers: cartHeaders(token),
	});
	refresh();
}

export async function applyCartCoupon(formData: FormData): Promise<void> {
	const token = await cartToken(false);
	const code = String(formData.get("code") ?? "").trim();
	if (!token) throw new Error("Your shopping cart is no longer available.");
	if (!code) throw new Error("Enter a coupon code.");

	await knbRequest("store/v1/cart/coupon", {
		method: "POST",
		headers: cartHeaders(token),
		body: { code },
	});
	refresh();
}

export async function removeCartCoupon(): Promise<void> {
	const token = await cartToken(false);
	if (!token) throw new Error("Your shopping cart is no longer available.");

	await knbRequest("store/v1/cart/coupon", {
		method: "DELETE",
		headers: cartHeaders(token),
	});
	refresh();
}

export async function prepareDelivery(
	_previousState: CheckoutActionState,
	formData: FormData,
): Promise<CheckoutActionState> {
	const token = await cartToken(false);
	if (!token) return { error: "Your shopping cart is empty or expired." };
	const customer = {
		name: String(formData.get("customer_name") ?? "").trim(),
		email: String(formData.get("customer_email") ?? "").trim(),
		phone: String(formData.get("customer_phone") ?? "").trim(),
	};
	const address = {
		first_name: customer.name.split(/\s+/)[0] ?? "",
		last_name: customer.name.split(/\s+/).slice(1).join(" "),
		address_line_1: String(formData.get("address_line_1") ?? "").trim(),
		address_line_2: String(formData.get("address_line_2") ?? "").trim(),
		city: String(formData.get("city") ?? "").trim(),
		state: String(formData.get("state") ?? "").trim(),
		postcode: String(formData.get("postcode") ?? "").trim(),
		country: String(formData.get("country") ?? "GH").trim(),
		email: customer.email,
		phone: customer.phone,
	};
	if (!customer.name || !customer.email || !customer.phone || !address.address_line_1 || !address.city) {
		return { error: "Complete your name, email, phone, street address, and city to continue." };
	}

	try {
		const headers = cartHeaders(token);
		await knbRequest("store/v1/cart/customer", {
			method: "PUT",
			headers,
			body: { billing_address: address, shipping_address: address },
		});
		const [rates, paymentProvider] = await Promise.all([
			knbRequest<ShippingRate[]>("store/v1/cart/shipping-rates", { headers }),
			knbRequest<PaymentProvider>("marketplace/payment-provider"),
		]);
		return { rates: rates.data, customer, paymentProvider: paymentProvider.data };
	} catch (error) {
		if (error instanceof KnbApiError) return { error: error.message };
		throw error;
	}
}

export async function placeStoreOrder(
	_previousState: CheckoutActionState,
	formData: FormData,
): Promise<CheckoutActionState> {
	let createdOrder: { sale_number: string; tracking_token: string } | null = null;
	try {
		const token = await cartToken(false);
		if (!token) throw new Error("Your shopping cart is empty or expired.");
		const customer = {
			customer_name: String(formData.get("customer_name") ?? "").trim(),
			customer_email: String(formData.get("customer_email") ?? "").trim(),
			customer_phone: String(formData.get("customer_phone") ?? "").trim(),
		};
		if (!customer.customer_name || !customer.customer_email || !customer.customer_phone) {
			return { error: "Customer name, email, and phone are required before placing your order." };
		}
		const providerIntegrationId = Number(formData.get("provider_integration_id"));
		if (!Number.isInteger(providerIntegrationId) || providerIntegrationId < 1) {
			return { error: "The payment provider selection is missing. Refresh checkout and try again." };
		}

		const headers = cartHeaders(token);
		const customerToken = (await cookies()).get("knb_customer_session")?.value;
		if (customerToken) headers.Authorization = `Bearer ${customerToken}`;
		const [zoneRateValue, encodedMethodCode = ""] = String(formData.get("delivery_rate") ?? "").split(":", 2);
		const zoneRateId = Number(zoneRateValue);
		const methodCode = decodeURIComponent(encodedMethodCode);
		if (!methodCode || !Number.isInteger(zoneRateId) || zoneRateId < 1) {
			throw new Error("Select an available delivery method before placing your order.");
		}
		await knbRequest("store/v1/cart/shipping-rate", {
			method: "POST",
			headers,
			body: { method_code: methodCode, zone_rate_id: zoneRateId },
		});
		const order = await knbRequest<{
			sale_number: string;
			tracking_token: string;
			status: string;
			total: string;
		}>("store/v1/checkout", {
			method: "POST",
			headers,
			body: customer,
		});
		createdOrder = order.data;

		const cookieStore = await cookies();
		cookieStore.set(ORDER_COOKIE, order.data.tracking_token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/",
			maxAge: 60 * 60 * 24 * 14,
		});
		cookieStore.delete(CART_COOKIE);

		const payment = await knbRequest<{ checkout_url: string }>(
			`marketplace/orders/${encodeURIComponent(order.data.tracking_token)}/payment`,
			{
				method: "POST",
				body: {
					email: customer.customer_email,
					provider_integration_id: providerIntegrationId,
				},
			},
		);
		if (!payment.data.checkout_url) {
			throw new Error("The payment provider did not return a checkout link.");
		}
		redirect(payment.data.checkout_url);
	} catch (error) {
		if (error instanceof KnbApiError) {
			return {
				error: createdOrder
					? `Order ${createdOrder.sale_number} was created, but payment could not start: ${error.message}`
					: error.message,
				trackingToken: createdOrder?.tracking_token,
			};
		}
		throw error;
	}
}
