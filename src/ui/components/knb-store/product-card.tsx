import Link from "next/link";
import { PackageOpen, ShoppingCart } from "lucide-react";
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
				className="relative mb-3 flex aspect-[4/4] items-center justify-center overflow-hidden rounded-card border border-border bg-secondary p-4 transition-colors group-hover:border-primary/40"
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
					<div className="flex h-full w-full flex-col items-center justify-center rounded-sm bg-background px-3 text-center">
						<div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
							<PackageOpen className="h-7 w-7" />
						</div>
						<span className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
							{product.category?.name ?? "Marketplace find"}
						</span>
						<span className="mt-1 line-clamp-2 text-sm font-semibold text-foreground">{product.name}</span>
					</div>
				)}
				{product.is_featured ? (
					<span className="absolute left-2 top-2 rounded-sm bg-primary px-2 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-primary-foreground">
						Featured
					</span>
				) : null}
			</Link>
			{product.category ? (
				<p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
					{product.category.name}
				</p>
			) : null}
			<Link
				href={href}
				className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground hover:text-primary"
			>
				{product.name}
			</Link>
			<p className="mt-2 text-base font-bold text-primary">
				{formatKnbMoney(product.price, product.currency)}
				{product.unit ? (
					<span className="text-xs font-normal text-muted-foreground"> / {product.unit}</span>
				) : null}
			</p>
			<div className="mt-auto flex items-center justify-between gap-3 pt-4">
				<span className={`text-[0.65rem] ${stock > 0 ? "text-success" : "text-destructive"}`}>
					{stock > 0 ? "● In stock" : "Out of stock"}
				</span>
				{stock > 0 ? (
					<form action={addToCart}>
						<input type="hidden" name="product_id" value={product.id} />
						<button
							type="submit"
							className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card transition-transform hover:scale-105"
							aria-label={`Add ${product.name} to cart`}
						>
							<ShoppingCart className="h-4 w-4" />
						</button>
					</form>
				) : null}
			</div>
		</article>
	);
}
