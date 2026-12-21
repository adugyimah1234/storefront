import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getProducts } from "@/lib/knb-api";
import { buildStorefrontPath } from "@/lib/storefront-path";
import { KnbProductCard } from "@/ui/components/knb-store/product-card";

type Props = {
	params: Promise<{ locale: string; channel: string }>;
	searchParams: Promise<{ q?: string; category?: string; sort?: string; page?: string }>;
};

export async function generateMetadata() {
	return {
		title: "Shop provisions",
		description: "Browse everyday groceries and household provisions from KNB Market.",
	};
}

export default function ProductsPage(props: Props) {
	return (
		<Suspense
			fallback={
				<div className="container-content py-16">
					<div className="h-[32rem] animate-pulse rounded-card bg-secondary" />
				</div>
			}
		>
			<ProductsContent {...props} />
		</Suspense>
	);
}

async function ProductsContent({ params, searchParams }: Props) {
	await connection();
	const [{ locale, channel }, filters] = await Promise.all([params, searchParams]);
	const query = new URLSearchParams({ per_page: "24" });
	const search = filters.q?.trim();
	if (search) query.set("q", search.slice(0, 120));
	if (filters.category) query.set("category", filters.category);
	if (filters.sort && ["featured", "newest", "name", "price_asc", "price_desc"].includes(filters.sort)) {
		query.set("sort", filters.sort);
	}
	const page = Math.max(1, Number(filters.page) || 1);
	query.set("page", String(page));

	const results = await getProducts(query);
	const basePath = buildStorefrontPath(locale, channel, "/products");
	const title = search ? `Results for “${search}”` : "Shop provisions";
	const previous = new URLSearchParams(query);
	const next = new URLSearchParams(query);
	previous.set("page", String(Math.max(1, page - 1)));
	next.set("page", String(Math.min(results.last_page, page + 1)));

	return (
		<div className="container-content py-10 sm:py-14">
			<div className="border-b border-border pb-7">
				<p className="text-eyebrow font-semibold uppercase tracking-[0.2em] text-muted-foreground">
					KNB Market / Catalogue
				</p>
				<div className="mt-3 flex flex-wrap items-end justify-between gap-5">
					<div>
						<h1 className="text-h1 font-semibold tracking-tight text-foreground">{title}</h1>
						<p className="mt-2 text-sm text-muted-foreground">
							{results.total} {results.total === 1 ? "item" : "items"} available
						</p>
					</div>
					<form action={basePath} method="get" className="flex items-center gap-2">
						{search ? <input type="hidden" name="q" value={search} /> : null}
						<label htmlFor="product-sort" className="text-sm text-muted-foreground">
							Sort by
						</label>
						<select
							id="product-sort"
							name="sort"
							defaultValue={filters.sort ?? "featured"}
							className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
						>
							<option value="featured">Featured</option>
							<option value="newest">Newest</option>
							<option value="name">Name</option>
							<option value="price_asc">Price: low to high</option>
							<option value="price_desc">Price: high to low</option>
						</select>
						<button className="h-10 rounded-button border border-border px-4 text-sm font-medium hover:bg-secondary">
							Apply
						</button>
					</form>
				</div>
			</div>

			{results.data.length ? (
				<div className="grid grid-cols-2 gap-x-4 gap-y-10 py-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
					{results.data.map((product) => (
						<KnbProductCard key={product.id} product={product} locale={locale} channel={channel} />
					))}
				</div>
			) : (
				<div className="py-20 text-center">
					<h2 className="text-xl font-semibold text-foreground">No provisions found</h2>
					<p className="mt-2 text-sm text-muted-foreground">
						Try a different search or browse the full shop.
					</p>
					<Link
						href={basePath}
						className="mt-5 inline-block text-sm font-semibold underline underline-offset-4"
					>
						View all products
					</Link>
				</div>
			)}

			{results.last_page > 1 ? (
				<nav
					aria-label="Product pages"
					className="flex items-center justify-between border-t border-border pt-6"
				>
					{page > 1 ? (
						<Link
							href={`${basePath}?${previous.toString()}`}
							className="text-sm font-medium underline underline-offset-4"
						>
							Previous
						</Link>
					) : (
						<span />
					)}
					<p className="text-sm text-muted-foreground">
						Page {results.current_page} of {results.last_page}
					</p>
					{page < results.last_page ? (
						<Link
							href={`${basePath}?${next.toString()}`}
							className="text-sm font-medium underline underline-offset-4"
						>
							Next
						</Link>
					) : (
						<span />
					)}
				</nav>
			) : null}
		</div>
	);
}
