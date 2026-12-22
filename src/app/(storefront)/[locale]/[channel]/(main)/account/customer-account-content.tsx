import Link from "next/link";
import { ArrowRight, PackageCheck, Settings, ShoppingBag, UserRound } from "lucide-react";
import { signOutCustomer } from "@/app/storefront-customer-actions";
import { formatKnbMoney } from "@/lib/knb-format";
import type { StorefrontCustomer, StorefrontCustomerOrder } from "@/lib/storefront-customer";
import { buildStorefrontPath } from "@/lib/storefront-path";

export function CustomerAccountContent({
	customer,
	orders,
	locale,
	channel,
}: {
	customer: StorefrontCustomer;
	orders: StorefrontCustomerOrder[];
	locale: string;
	channel: string;
}) {
	return (
		<div className="container-content py-9 sm:py-14">
			<div className="flex flex-wrap items-end justify-between gap-5">
				<div>
					<p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Your account</p>
					<h1 className="mt-2 text-h1 font-bold tracking-tight">Hello, {customer.name.split(/\s+/)[0]}</h1>
					<p className="mt-2 text-sm text-muted-foreground">Review your orders and manage your details.</p>
				</div>
				<form action={signOutCustomer}>
					<input type="hidden" name="locale" value={locale} />
					<input type="hidden" name="channel" value={channel} />
					<button
						type="submit"
						className="rounded-button border border-border px-4 py-2.5 text-sm font-semibold hover:bg-secondary"
					>
						Sign out
					</button>
				</form>
			</div>

			<div className="mt-8 grid gap-4 sm:grid-cols-3">
				<AccountSummary
					icon={<PackageCheck className="h-5 w-5" />}
					label="Orders placed"
					value={String(orders.length)}
				/>
				<AccountSummary
					icon={<UserRound className="h-5 w-5" />}
					label="Account email"
					value={customer.email}
				/>
				<AccountSummary
					icon={<ShoppingBag className="h-5 w-5" />}
					label="Shopping"
					value="Guest checkout available"
				/>
			</div>

			<section className="mt-10">
				<div className="mb-5 flex items-end justify-between gap-4">
					<div>
						<p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
							Your purchases
						</p>
						<h2 className="mt-1 text-2xl font-bold tracking-tight">Recent orders</h2>
					</div>
					<Link
						href={buildStorefrontPath(locale, channel, "/account/orders")}
						className="flex items-center gap-1 text-sm font-bold text-primary"
					>
						View order history <ArrowRight className="h-4 w-4" />
					</Link>
				</div>
				{orders.length ? (
					<div className="overflow-hidden rounded-card border border-border">
						{orders.slice(0, 5).map((order) => (
							<div
								key={order.sale_number}
								className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-4 last:border-b-0 sm:px-6"
							>
								<div>
									<p className="font-bold">{order.sale_number}</p>
									<p className="mt-1 text-xs text-muted-foreground">
										{new Date(order.created_at).toLocaleDateString(locale, { dateStyle: "medium" })}
										{" · "}
										{order.items.length} {order.items.length === 1 ? "item" : "items"}
									</p>
								</div>
								<div className="text-right">
									<p className="font-bold">{formatKnbMoney(order.total, order.currency)}</p>
									<p className="mt-1 text-xs capitalize text-muted-foreground">
										{(order.delivery_status || order.status).replaceAll("_", " ")}
									</p>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="rounded-card border border-dashed border-border px-6 py-12 text-center">
						<PackageCheck className="mx-auto h-8 w-8 text-muted-foreground" />
						<h3 className="mt-4 font-bold">No account orders yet</h3>
						<p className="mt-1 text-sm text-muted-foreground">
							Orders placed while signed in will appear here.
						</p>
						<Link
							href={buildStorefrontPath(locale, channel, "/products")}
							className="mt-5 inline-flex items-center gap-2 rounded-button bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
						>
							Start shopping <ArrowRight className="h-4 w-4" />
						</Link>
					</div>
				)}
			</section>

			<section className="mt-8 grid gap-5 rounded-card border border-border bg-secondary/50 p-5 sm:grid-cols-2 sm:p-7">
				<div>
					<p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Profile</p>
					<h2 className="mt-2 text-lg font-bold">{customer.name}</h2>
					<p className="mt-1 text-sm text-muted-foreground">{customer.email}</p>
					<p className="mt-1 text-sm text-muted-foreground">
						{customer.phone || "Add a phone number at checkout"}
					</p>
					<Link
						href={buildStorefrontPath(locale, channel, "/account/settings")}
						className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-primary"
					>
						<Settings className="h-4 w-4" /> Manage profile and password
					</Link>
				</div>
				<div className="sm:border-l sm:border-border sm:pl-7">
					<p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
						Shop as a guest
					</p>
					<p className="mt-2 text-sm leading-6 text-muted-foreground">
						No sign-in is required to browse, add items to your cart, or complete an order.
					</p>
					<Link
						href={buildStorefrontPath(locale, channel, "/products")}
						className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary"
					>
						Continue shopping <ArrowRight className="h-4 w-4" />
					</Link>
				</div>
			</section>
		</div>
	);
}

function AccountSummary({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
	return (
		<div className="flex min-w-0 items-center gap-3 rounded-card border border-border bg-card p-4">
			<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
				{icon}
			</span>
			<div className="min-w-0">
				<p className="text-xs text-muted-foreground">{label}</p>
				<p className="truncate text-sm font-bold">{value}</p>
			</div>
		</div>
	);
}
