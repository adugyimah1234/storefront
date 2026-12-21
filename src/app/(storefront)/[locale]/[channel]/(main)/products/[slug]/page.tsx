import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { addToCart } from "@/app/knb-actions";
import { KnbApiError, getProduct, type KnbProduct } from "@/lib/knb-api";
import { formatKnbMoney } from "@/lib/knb-format";
import { buildStorefrontPath } from "@/lib/storefront-path";

type Props = {
	params: Promise<{ locale: string; channel: string; slug: string }>;
};

export async function generateMetadata({ params }: Props) {
	await connection();
	const { slug } = await params;
	try {
		const product = await getProduct(slug);
		return {
			title: product.name,
			description: product.short_description ?? product.description ?? `${product.name} from KNB Market.`,
		};
	} catch (error) {
		if (error instanceof KnbApiError && error.status === 404) {
			return { title: "Product not found" };
		}
		throw error;
	}
}

export default function ProductPage({ params }: Props) {
	return (
		<Suspense
			fallback={
				<div className="container-content py-16">
					<div className="h-96 animate-pulse rounded-card bg-secondary" />
				</div>
			}
		>
			<ProductContent params={params} />
		</Suspense>
	);
}

async function ProductContent({ params }: Props) {
	await connection();
	const { locale, channel, slug } = await params;
	let product: KnbProduct;
	try {
		product = await getProduct(slug);
	} catch (error) {
		if (error instanceof KnbApiError && error.status === 404) notFound();
		throw error;
	}

	const productsPath = buildStorefrontPath(locale, channel, "/products");
	const image = product.images[0];
	const stock = Number(product.available_stock);

	return (
		<div className="container-content py-9 sm:py-14">
			<nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
				<Link href={productsPath} className="hover:text-foreground">
					Shop
				</Link>
				<span aria-hidden="true" className="px-2">
					/
				</span>
				<span className="text-foreground">{product.name}</span>
			</nav>
			<div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
				<div className="flex aspect-square items-center justify-center overflow-hidden rounded-card border border-border bg-secondary p-8">
					{image ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img src={image.url} alt={image.alt || product.name} className="h-full w-full object-contain" />
					) : (
						<p className="text-lg font-medium text-muted-foreground">{product.name}</p>
					)}
				</div>
				<div className="py-2 lg:py-8">
					{product.category ? (
						<p className="text-eyebrow font-semibold uppercase tracking-[0.2em] text-muted-foreground">
							{product.category.name}
						</p>
					) : null}
					<h1 className="mt-3 text-h1 font-semibold leading-tight tracking-tight text-foreground">
						{product.name}
					</h1>
					<p className="mt-5 text-2xl font-semibold tabular-nums text-foreground">
						{formatKnbMoney(product.price, product.currency)}
						{product.unit ? (
							<span className="ml-2 text-sm font-normal text-muted-foreground">/ {product.unit}</span>
						) : null}
					</p>
					<p className={`mt-4 text-sm ${stock > 0 ? "text-muted-foreground" : "text-destructive"}`}>
						{stock > 0 ? `${product.available_stock} available` : "Currently out of stock"}
					</p>
					{product.short_description || product.description ? (
						<p className="mt-7 max-w-prose whitespace-pre-line text-sm leading-7 text-muted-foreground">
							{product.short_description ?? product.description}
						</p>
					) : null}

					{stock > 0 ? (
						<form action={addToCart} className="mt-8 max-w-sm space-y-4">
							<input type="hidden" name="product_id" value={product.id} />
							{product.variants.length ? (
								<label className="block text-sm font-medium text-foreground">
									Choose an option
									<select
										name="variant_id"
										required
										defaultValue=""
										className="mt-2 block h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
									>
										<option value="" disabled>
											Select pack / variant
										</option>
										{product.variants.map((variant) => (
											<option key={variant.id} value={variant.id}>
												{variant.sku} — {formatKnbMoney(variant.price, product.currency)}
											</option>
										))}
									</select>
								</label>
							) : null}
							<button
								type="submit"
								className="w-full rounded-button bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-85"
							>
								Add to cart
							</button>
						</form>
					) : null}

					<div className="mt-8 border-t border-border pt-5">
						<p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
							Straightforward shopping
						</p>
						<p className="mt-2 text-sm leading-6 text-muted-foreground">
							Your order and stock availability are checked directly against KNB Market.
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
