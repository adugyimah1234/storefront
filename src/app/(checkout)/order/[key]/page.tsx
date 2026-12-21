import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { KnbApiError, getOrder } from "@/lib/knb-api";
import { formatPageTitle } from "@/config/brand";

export const instant = false;
export const prefetch = "force-disabled";

export const metadata = {
	title: formatPageTitle("Order status"),
	robots: { index: false, follow: false },
};

export default function OrderStatusPage(props: { params: Promise<{ key: string }> }) {
	return (
		<Suspense
			fallback={
				<main className="container-content py-16">
					<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-card bg-secondary" />
				</main>
			}
		>
			<OrderStatusContent params={props.params} />
		</Suspense>
	);
}

async function OrderStatusContent({ params }: { params: Promise<{ key: string }> }) {
	await connection();
	const { key } = await params;
	let order;
	try {
		order = await getOrder(key);
	} catch (error) {
		if (error instanceof KnbApiError && error.status === 404) notFound();
		throw error;
	}

	return (
		<main className="container-content py-16 sm:py-24">
			<div className="mx-auto max-w-2xl rounded-card border border-border bg-background p-7 sm:p-10">
				<p className="text-eyebrow font-semibold uppercase tracking-[0.2em] text-muted-foreground">
					Order {order.sale_number}
				</p>
				<h1 className="mt-3 text-h1 font-semibold tracking-tight text-foreground">
					Your order is in progress
				</h1>
				<p className="mt-4 max-w-prose text-sm leading-6 text-muted-foreground">
					We received your order. You can return to this page to check the latest payment and delivery status.
				</p>
				<dl className="mt-8 divide-y divide-border border-y border-border">
					<div className="flex items-center justify-between gap-4 py-4">
						<dt className="text-sm text-muted-foreground">Payment</dt>
						<dd className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold capitalize text-foreground">
							{(order.payment_status ?? order.status).replaceAll("_", " ")}
						</dd>
					</div>
					<div className="flex items-center justify-between gap-4 py-4">
						<dt className="text-sm text-muted-foreground">Delivery</dt>
						<dd className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold capitalize text-foreground">
							{(order.delivery_status ?? "pending").replaceAll("_", " ")}
						</dd>
					</div>
					{order.total ? (
						<div className="flex items-center justify-between gap-4 py-4">
							<dt className="text-sm text-muted-foreground">Order total</dt>
							<dd className="text-sm font-semibold tabular-nums">
								{order.currency ?? "GHS"} {order.total}
							</dd>
						</div>
					) : null}
				</dl>
				<p className="mt-5 text-xs text-muted-foreground">
					Tracking reference: <span className="font-mono">{order.tracking_token}</span>
				</p>
				<Link
					href="/"
					className="mt-8 inline-block rounded-button bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
				>
					Back to KNB Market
				</Link>
			</div>
		</main>
	);
}
