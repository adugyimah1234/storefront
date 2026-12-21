import "server-only";

export type KnbProduct = {
	id: number;
	name: string;
	slug: string;
	sku: string | null;
	barcode: string | null;
	category: { id: number | null; name: string; slug: string } | null;
	unit: string | null;
	price: string;
	currency: string;
	available_stock: string;
	short_description: string | null;
	description: string | null;
	images: { url: string; alt: string }[];
	variants: { id: number; sku: string; barcode: string | null; price: string }[];
	is_featured: boolean;
	created_at: string;
	tax_rates: { name: string; code: string; rate: string; is_compound: boolean }[];
};

export type KnbProductPage = {
	data: KnbProduct[];
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
};

export type KnbCart = {
	cart_token: string;
	currency: string;
	items: {
		key: string;
		product_id: number;
		variant_id: number | null;
		name: string;
		quantity: string;
		unit_price: string;
		line_total: string;
	}[];
	coupons: { code: string }[];
	billing_address: Record<string, string> | null;
	shipping_address: Record<string, string> | null;
	shipping_method: string | null;
	shipping_rate_id: number | null;
	totals: {
		subtotal: string;
		tax_total: string;
		discount_total: string;
		shipping_total: string;
		total: string;
	};
};

export type KnbOrder = {
	sale_number: string;
	tracking_token: string;
	status: string;
	payment_status?: string | null;
	delivery_status?: string;
	total?: string;
	currency?: string;
	updated_at?: string;
};

export class KnbApiError extends Error {
	constructor(
		message: string,
		public readonly status: number,
	) {
		super(message);
		this.name = "KnbApiError";
	}
}

function apiUrl(path: string): string {
	const baseUrl = process.env.KNB_API_URL?.replace(/\/+$/, "");
	if (!baseUrl) {
		throw new Error("Missing KNB_API_URL environment variable.");
	}

	return `${baseUrl}/api/${path.replace(/^\/+/, "")}`;
}

export async function knbRequest<T>(
	path: string,
	options: {
		method?: string;
		body?: unknown;
		headers?: Record<string, string>;
	} = {},
): Promise<{ data: T; headers: Headers }> {
	const headers = new Headers(options.headers);
	if (options.body !== undefined) {
		headers.set("Content-Type", "application/json");
	}
	if (path.startsWith("marketplace/")) {
		const key = process.env.RETAIL_MARKETPLACE_API_KEY;
		if (!key) {
			throw new Error("Missing RETAIL_MARKETPLACE_API_KEY environment variable.");
		}
		headers.set("X-Marketplace-Key", key);
	}

	const response = await fetch(apiUrl(path), {
		method: options.method ?? "GET",
		headers,
		body: options.body === undefined ? undefined : JSON.stringify(options.body),
		cache: "no-store",
	});
	const payload: unknown = await response.json();

	if (!response.ok) {
		const message =
			typeof payload === "object" &&
			payload !== null &&
			"message" in payload &&
			typeof payload.message === "string"
				? payload.message
				: `KNB API request failed with status ${response.status}.`;
		throw new KnbApiError(message, response.status);
	}

	if (typeof payload !== "object" || payload === null || !("data" in payload)) {
		throw new Error("KNB API returned an invalid response.");
	}

	return { data: payload.data as T, headers: response.headers };
}

export async function getProducts(query: URLSearchParams = new URLSearchParams()): Promise<KnbProductPage> {
	const suffix = query.size ? `?${query.toString()}` : "";
	const result = await knbRequest<KnbProductPage>(`marketplace/products${suffix}`);
	return result.data;
}

export async function getProduct(identifier: string): Promise<KnbProduct> {
	const result = await knbRequest<KnbProduct>(`marketplace/products/${encodeURIComponent(identifier)}`);
	return result.data;
}

export async function getOrder(trackingToken: string): Promise<KnbOrder> {
	const result = await knbRequest<KnbOrder>(`marketplace/orders/${encodeURIComponent(trackingToken)}`);
	return result.data;
}

export async function getCart(token: string): Promise<KnbCart> {
	const result = await knbRequest<KnbCart>("store/v1/cart", {
		headers: { "X-Cart-Token": token },
	});
	return result.data;
}
