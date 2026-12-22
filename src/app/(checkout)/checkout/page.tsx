import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { formatPageTitle } from "@/config/brand";
import { KnbCheckoutForm } from "@/checkout/knb-checkout-form";
import { formatKnbMoney } from "@/lib/knb-format";
import { currentKnbCart } from "@/lib/knb-cart-server";
import { getStorefrontCustomerProfile } from "@/lib/storefront-customer";

export const prefetch = "force-disabled";

export const metadata = {
	title: formatPageTitle("Checkout"),
	description: "Complete your KNB Market order securely.",
};

export default function CheckoutPage() {
	return (
		<Suspense
			fallback={
				<main className="container-content py-16">
					<div className="h-96 animate-pulse rounded-card bg-secondary" />
				</main>
			}
		>
			<CheckoutContent />
		</Suspense>
	);
}

async function CheckoutContent() {
	const [{ cart, expired }, customer] = await Promise.all([currentKnbCart(), getStorefrontCustomerProfile()]);
	if (!cart || cart.items.length === 0) {
		if (!expired) redirect("/");
		return (
			<main className="container-content py-16">
				<h1 className="text-h1 font-semibold text-foreground">Your cart has expired</h1>
				<p className="mt-3 text-sm text-muted-foreground">
					Return to the shop and add your provisions again.
				</p>
				<Link href="/" className="mt-6 inline-block text-sm font-semibold underline underline-offset-4">
					Back to shop
				</Link>
			</main>
		);
	}

	return (
		<main className="container-content py-10 sm:py-14">
			<p className="text-eyebrow font-semibold uppercase tracking-[0.2em] text-muted-foreground">
				Secure checkout
			</p>
			<h1 className="mt-2 text-h1 font-semibold tracking-tight text-foreground">Delivery details</h1>
			<div className="mt-9 grid gap-10 lg:grid-cols-[1fr_21rem] lg:gap-16">
				<section className="max-w-2xl">
					<KnbCheckoutForm customer={customer} />
				</section>
				<aside className="h-fit rounded-card border border-border bg-secondary/60 p-5">
					<h2 className="text-lg font-semibold text-foreground">Your order</h2>
					<ul className="mt-5 space-y-4">
						{cart.items.map((item) => (
							<li key={item.key} className="flex justify-between gap-4 text-sm">
								<span className="text-muted-foreground">
									{item.name} <span className="text-xs">× {Number(item.quantity)}</span>
								</span>
								<span className="shrink-0 font-medium tabular-nums">
									{formatKnbMoney(item.line_total, cart.currency)}
								</span>
							</li>
						))}
					</ul>
					<dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
						<div className="flex justify-between gap-4">
							<dt className="text-muted-foreground">Subtotal</dt>
							<dd>{formatKnbMoney(cart.totals.subtotal, cart.currency)}</dd>
						</div>
						<div className="flex justify-between gap-4">
							<dt className="text-muted-foreground">Estimated tax</dt>
							<dd>{formatKnbMoney(cart.totals.tax_total, cart.currency)}</dd>
						</div>
						<div className="flex justify-between gap-4 border-t border-border pt-4 text-base font-semibold">
							<dt>Total</dt>
							<dd className="tabular-nums">{formatKnbMoney(cart.totals.total, cart.currency)}</dd>
						</div>
					</dl>
				</aside>
			</div>
		</main>
	);
}
