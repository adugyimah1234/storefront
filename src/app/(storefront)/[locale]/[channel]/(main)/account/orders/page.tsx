import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, PackageCheck } from "lucide-react";
import { formatKnbMoney } from "@/lib/knb-format";
import { getStorefrontCustomer } from "@/lib/storefront-customer";
import { buildStorefrontPath } from "@/lib/storefront-path";

export const metadata = {
	title: "Order history",
	description: "Review your KNB Market purchases and delivery status.",
};

export default function OrdersPage({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	return (
		<Suspense fallback={<OrdersFallback />}>
			<OrdersContent params={params} />
		</Suspense>
	);
}

async function OrdersContent({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	await connection();
	const { locale, channel } = await params;
	const account = await getStorefrontCustomer();
	if (!account) redirect(buildStorefrontPath(locale, channel, "/login"));

	return (
		<div className="container-content min-h-[60svh] py-9 sm:py-14">
			<Link
				href={buildStorefrontPath(locale, channel, "/account")}
				className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
			>
				<ArrowLeft className="h-4 w-4" /> Your account
			</Link>
			<p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-primary">Your purchases</p>
			<h1 className="mt-2 text-h1 font-bold tracking-tight">Order history</h1>
			{account.orders.length ? (
				<div className="mt-7 space-y-4">
					{account.orders.map((order) => (
						<article key={order.sale_number} className="rounded-card border border-border bg-card p-5 sm:p-6">
							<div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
								<div>
									<h2 className="font-bold">{order.sale_number}</h2>
									<p className="mt-1 text-sm text-muted-foreground">
										{new Date(order.created_at).toLocaleDateString(locale, { dateStyle: "long" })}
									</p>
								</div>
								<div className="text-right">
									<p className="font-bold">{formatKnbMoney(order.total, order.currency)}</p>
									<p className="mt-1 text-xs capitalize text-muted-foreground">
										{(order.delivery_status || order.status).replaceAll("_", " ")}
									</p>
								</div>
							</div>
							<ul className="mt-4 divide-y divide-border">
								{order.items.map((item, index) => (
									<li
										key={`${order.sale_number}-${index}`}
										className="flex justify-between gap-4 py-3 text-sm"
									>
										<span className="text-muted-foreground">
											{item.name} × {Number(item.quantity)}
										</span>
										<span className="shrink-0 font-medium">
											{formatKnbMoney(item.line_total, order.currency)}
										</span>
									</li>
								))}
							</ul>
						</article>
					))}
				</div>
			) : (
				<div className="mt-7 rounded-card border border-dashed border-border px-6 py-14 text-center">
					<PackageCheck className="mx-auto h-9 w-9 text-muted-foreground" />
					<h2 className="mt-4 text-lg font-bold">No orders to show</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						Future purchases made while signed in will appear here.
					</p>
				</div>
			)}
		</div>
	);
}

function OrdersFallback() {
	return (
		<div aria-hidden="true" className="container-content py-12">
			<div className="h-80 animate-pulse rounded-card bg-secondary" />
		</div>
	);
}
