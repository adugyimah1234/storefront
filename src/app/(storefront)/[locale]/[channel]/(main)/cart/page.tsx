import { Suspense } from "react";
import Link from "next/link";
import { type Metadata } from "next";
import { applyCartCoupon, removeCartCoupon, removeCartItem, updateCartItem } from "@/app/knb-actions";
import { formatKnbMoney } from "@/lib/knb-format";
import { currentKnbCart } from "@/lib/knb-cart-server";
import { buildStorefrontPath } from "@/lib/storefront-path";

export const metadata: Metadata = {
	title: "Your cart",
	description: "Review your KNB Market shopping cart.",
};

export default function CartPage(props: { params: Promise<{ locale: string; channel: string }> }) {
	return (
		<Suspense
			fallback={
				<div className="container-content py-16">
					<div className="h-80 animate-pulse rounded-card bg-secondary" />
				</div>
			}
		>
			<CartContent params={props.params} />
		</Suspense>
	);
}

async function CartContent({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	const [{ locale, channel }, { cart, expired }] = await Promise.all([params, currentKnbCart()]);
	const productsPath = buildStorefrontPath(locale, channel, "/products");

	return (
		<div className="container-content py-10 sm:py-14">
			<p className="text-eyebrow font-semibold uppercase tracking-[0.2em] text-muted-foreground">
				Your selection
			</p>
			<h1 className="mt-2 text-h1 font-semibold tracking-tight text-foreground">Shopping cart</h1>
			{!cart || cart.items.length === 0 ? (
				<div className="mt-10 rounded-card border border-border bg-secondary/60 px-6 py-14 text-center">
					<h2 className="text-xl font-semibold text-foreground">
						{expired ? "Your cart has expired" : "Your cart is empty"}
					</h2>
					<p className="mt-2 text-sm text-muted-foreground">
						{expired
							? "Start a fresh cart with the provisions you need."
							: "Find something for your home in our shop."}
					</p>
					<Link
						href={productsPath}
						className="mt-6 inline-block rounded-button bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
					>
						Browse provisions
					</Link>
				</div>
			) : (
				<div className="mt-9 grid gap-10 lg:grid-cols-[1fr_21rem] lg:gap-16">
					<ul className="divide-y divide-border border-y border-border">
						{cart.items.map((item) => (
							<li key={item.key} className="grid gap-4 py-6 sm:grid-cols-[1fr_auto] sm:items-center">
								<div>
									<Link
										href={buildStorefrontPath(locale, channel, `/products/${item.product_id}`)}
										className="font-semibold text-foreground hover:underline"
									>
										{item.name}
									</Link>
									<p className="mt-1 text-sm text-muted-foreground">
										{formatKnbMoney(item.unit_price, cart.currency)} each
									</p>
								</div>
								<div className="flex flex-wrap items-center gap-3">
									<form action={updateCartItem} className="flex items-center gap-2">
										<input type="hidden" name="item_id" value={item.key} />
										<label htmlFor={`quantity-${item.key}`} className="sr-only">
											Quantity
										</label>
										<input
											id={`quantity-${item.key}`}
											name="quantity"
											type="number"
											min="0.001"
											step="0.001"
											defaultValue={Number(item.quantity)}
											className="h-10 w-24 rounded-md border border-input bg-background px-2 text-sm"
										/>
										<button className="h-10 rounded-button border border-border px-3 text-xs font-semibold hover:bg-secondary">
											Update
										</button>
									</form>
									<form action={removeCartItem}>
										<input type="hidden" name="item_id" value={item.key} />
										<button className="h-10 px-2 text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">
											Remove
										</button>
									</form>
									<p className="w-full text-right text-sm font-semibold tabular-nums sm:w-auto">
										{formatKnbMoney(item.line_total, cart.currency)}
									</p>
								</div>
							</li>
						))}
					</ul>

					<aside className="h-fit rounded-card border border-border bg-secondary/60 p-5">
						<h2 className="text-lg font-semibold text-foreground">Order summary</h2>
						<dl className="mt-5 space-y-3 text-sm">
							<div className="flex justify-between gap-4">
								<dt className="text-muted-foreground">Subtotal</dt>
								<dd className="font-medium tabular-nums">
									{formatKnbMoney(cart.totals.subtotal, cart.currency)}
								</dd>
							</div>
							<div className="flex justify-between gap-4">
								<dt className="text-muted-foreground">Estimated tax</dt>
								<dd className="font-medium tabular-nums">
									{formatKnbMoney(cart.totals.tax_total, cart.currency)}
								</dd>
							</div>
							{Number(cart.totals.discount_total) > 0 ? (
								<div className="flex justify-between gap-4">
									<dt className="text-muted-foreground">Discount</dt>
									<dd className="font-medium tabular-nums">
										−{formatKnbMoney(cart.totals.discount_total, cart.currency)}
									</dd>
								</div>
							) : null}
							<div className="flex justify-between gap-4">
								<dt className="text-muted-foreground">Delivery</dt>
								<dd className="font-medium tabular-nums">
									{formatKnbMoney(cart.totals.shipping_total, cart.currency)}
								</dd>
							</div>
							<div className="flex justify-between gap-4 border-t border-border pt-4 text-base">
								<dt className="font-semibold">Total</dt>
								<dd className="font-semibold tabular-nums">
									{formatKnbMoney(cart.totals.total, cart.currency)}
								</dd>
							</div>
						</dl>
						{cart.coupons[0] ? (
							<form
								action={removeCartCoupon}
								className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm"
							>
								<p className="text-muted-foreground">
									Coupon <span className="font-semibold text-foreground">{cart.coupons[0].code}</span>
								</p>
								<button className="text-xs font-medium underline underline-offset-4">Remove</button>
							</form>
						) : (
							<form action={applyCartCoupon} className="mt-5 flex gap-2 border-t border-border pt-4">
								<label htmlFor="coupon-code" className="sr-only">
									Coupon code
								</label>
								<input
									id="coupon-code"
									name="code"
									placeholder="Coupon code"
									className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm"
								/>
								<button className="h-10 rounded-button border border-border px-3 text-xs font-semibold hover:bg-background">
									Apply
								</button>
							</form>
						)}
						<Link
							href="/checkout"
							className="mt-6 block rounded-button bg-primary px-5 py-3.5 text-center text-sm font-semibold text-primary-foreground transition hover:opacity-85"
						>
							Continue to checkout
						</Link>
						<Link
							href={productsPath}
							className="mt-4 block text-center text-xs font-medium text-muted-foreground underline underline-offset-4"
						>
							Continue shopping
						</Link>
					</aside>
				</div>
			)}
		</div>
	);
}
