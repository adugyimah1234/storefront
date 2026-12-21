import Link from "next/link";
import { addToCart } from "@/app/knb-actions";
import type { KnbProduct } from "@/lib/knb-api";
import { formatKnbMoney } from "@/lib/knb-format";
import { buildStorefrontPath } from "@/lib/storefront-path";

export function KnbProductCard({
	product,
	locale,
	channel,
}: {
	product: KnbProduct;
	locale: string;
	channel: string;
}) {
	const href = buildStorefrontPath(locale, channel, `/products/${encodeURIComponent(product.slug)}`);
	const image = product.images[0];
	const stock = Number(product.available_stock);

	return (
		<article className="group flex h-full flex-col">
			<Link
				href={href}
				className="relative mb-4 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-card border border-border bg-secondary p-5"
			>
				{image ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={image.url}
						alt={image.alt || product.name}
						loading="lazy"
						className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
					/>
				) : (
					<span className="text-center text-sm font-medium text-muted-foreground">{product.name}</span>
				)}
				{product.is_featured ? (
					<span className="absolute left-3 top-3 rounded-sm bg-background px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-foreground">
						Popular
					</span>
				) : null}
			</Link>
			{product.category ? (
				<p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
					{product.category.name}
				</p>
			) : null}
			<Link href={href} className="mt-1 text-base font-semibold leading-snug text-foreground hover:underline">
				{product.name}
			</Link>
			<p className="mt-1 text-sm text-muted-foreground">
				{formatKnbMoney(product.price, product.currency)}
				{product.unit ? <span> / {product.unit}</span> : null}
			</p>
			<div className="mt-auto flex items-center justify-between gap-3 pt-4">
				<span className={`text-xs ${stock > 0 ? "text-muted-foreground" : "text-destructive"}`}>
					{stock > 0 ? "In stock" : "Out of stock"}
				</span>
				{stock > 0 ? (
					<form action={addToCart}>
						<input type="hidden" name="product_id" value={product.id} />
						<button
							type="submit"
							className="rounded-button bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-85"
						>
							Add
						</button>
					</form>
				) : null}
			</div>
		</article>
	);
}
