import "server-only";

import { cookies } from "next/headers";
import { KnbApiError, knbRequest } from "@/lib/knb-api";

const CUSTOMER_COOKIE = "knb_customer_session";

export type StorefrontCustomer = {
	id: number;
	name: string;
	email: string;
	phone: string | null;
};

export type StorefrontCustomerOrder = {
	sale_number: string;
	status: string;
	delivery_status: string | null;
	total: string;
	currency: string;
	created_at: string;
	items: { name: string; quantity: string; unit_price: string; line_total: string }[];
};

export async function storefrontCustomerToken(): Promise<string | null> {
	return (await cookies()).get(CUSTOMER_COOKIE)?.value ?? null;
}

export async function getStorefrontCustomer(): Promise<{
	customer: StorefrontCustomer;
	orders: StorefrontCustomerOrder[];
} | null> {
	const token = await storefrontCustomerToken();
	if (!token) return null;

	const headers = { Authorization: `Bearer ${token}` };
	try {
		const [customer, orders] = await Promise.all([
			knbRequest<StorefrontCustomer>("store/v1/customer", { headers }),
			knbRequest<StorefrontCustomerOrder[]>("store/v1/customer/orders", { headers }),
		]);
		return { customer: customer.data, orders: orders.data };
	} catch (error) {
		if (error instanceof KnbApiError && error.status === 401) return null;
		throw error;
	}
}

export async function getStorefrontCustomerProfile(): Promise<StorefrontCustomer | null> {
	const token = await storefrontCustomerToken();
	if (!token) return null;

	try {
		const customer = await knbRequest<StorefrontCustomer>("store/v1/customer", {
			headers: { Authorization: `Bearer ${token}` },
		});
		return customer.data;
	} catch (error) {
		if (error instanceof KnbApiError && error.status === 401) return null;
		throw error;
	}
}
