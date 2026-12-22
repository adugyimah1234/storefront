"use client";

import Link from "next/link";
import { useActionState } from "react";
import { placeStoreOrder, prepareDelivery } from "@/app/knb-actions";
import { formatKnbMoney } from "@/lib/knb-format";
import type { StorefrontCustomer } from "@/lib/storefront-customer";

export function KnbCheckoutForm({ customer }: { customer?: StorefrontCustomer | null }) {
	const [delivery, prepareAction, preparing] = useActionState(prepareDelivery, {});
	const [payment, placeOrderAction, placing] = useActionState(placeStoreOrder, {});
	const rates = delivery.rates ?? [];
	const readyToPay = Boolean(delivery.customer && rates.length && delivery.paymentProvider);
	const error = payment.error ?? delivery.error;

	return (
		<div className="space-y-7">
			{error ? (
				<div
					role="alert"
					className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
				>
					<p>{error}</p>
					{payment.trackingToken ? (
						<Link
							href={`/order/${payment.trackingToken}`}
							className="mt-2 inline-block font-semibold underline underline-offset-4"
						>
							View order status
						</Link>
					) : null}
				</div>
			) : null}
			{delivery.customer && rates.length === 0 && !delivery.error ? (
				<p
					role="status"
					className="rounded-md border border-border bg-secondary/60 p-4 text-sm text-muted-foreground"
				>
					No delivery service is configured for this address yet. Please contact the store before placing this
					order.
				</p>
			) : null}
			{readyToPay ? (
				<section aria-labelledby="delivery-options-heading">
					<div className="flex items-start justify-between gap-4">
						<div>
							<h2 id="delivery-options-heading" className="text-lg font-semibold text-foreground">
								Choose delivery
							</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								Delivering to {delivery.customer?.name}, {delivery.customer?.phone}
							</p>
						</div>
						<Link href="/checkout" className="text-xs font-medium underline underline-offset-4">
							Edit details
						</Link>
					</div>
					<form action={placeOrderAction} className="mt-5 space-y-4">
						<input type="hidden" name="customer_name" value={delivery.customer?.name} />
						<input type="hidden" name="customer_email" value={delivery.customer?.email} />
						<input type="hidden" name="customer_phone" value={delivery.customer?.phone} />
						<input type="hidden" name="provider_integration_id" value={delivery.paymentProvider?.id} />
						<fieldset className="space-y-3">
							<legend className="sr-only">Available delivery methods</legend>
							{rates.map((rate, index) => (
								<label
									key={rate.zone_rate_id}
									className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-4 transition has-[:checked]:border-foreground"
								>
									<input
										type="radio"
										name="delivery_rate"
										value={`${rate.zone_rate_id}:${encodeURIComponent(rate.code)}`}
										defaultChecked={index === 0}
										className="mt-1 accent-foreground"
									/>
									<span className="min-w-0 flex-1">
										<span className="block text-sm font-semibold text-foreground">{rate.name}</span>
										<span className="mt-1 block text-xs text-muted-foreground">
											{rate.zone ? `${rate.zone} · ` : ""}
											{rate.estimated_days} days
										</span>
									</span>
									<span className="text-sm font-semibold tabular-nums">
										{formatKnbMoney(rate.fee, "GHS")}
									</span>
								</label>
							))}
						</fieldset>
						<section
							aria-labelledby="payment-provider-heading"
							className="rounded-md border border-border bg-secondary/40 p-4"
						>
							<h3 id="payment-provider-heading" className="text-sm font-semibold text-foreground">
								Payment method
							</h3>
							<p className="mt-1 text-sm text-foreground">{delivery.paymentProvider?.name}</p>
							<p className="mt-2 text-xs leading-5 text-muted-foreground">
								{delivery.paymentProvider?.fee_disclosure}
							</p>
						</section>
						<button
							type="submit"
							disabled={placing}
							className="w-full rounded-button bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-85 disabled:cursor-wait disabled:opacity-60"
						>
							{placing ? "Creating your order…" : "Place order and pay"}
						</button>
					</form>
				</section>
			) : (
				<form action={prepareAction} className="space-y-5">
					<div className="grid gap-4 sm:grid-cols-2">
						<label className="text-sm font-medium text-foreground sm:col-span-2">
							Full name
							<input
								name="customer_name"
								autoComplete="name"
								required
								maxLength={255}
								defaultValue={customer?.name}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<label className="text-sm font-medium text-foreground">
							Email address
							<input
								name="customer_email"
								type="email"
								autoComplete="email"
								required
								maxLength={255}
								defaultValue={customer?.email}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<label className="text-sm font-medium text-foreground">
							Phone number
							<input
								name="customer_phone"
								type="tel"
								autoComplete="tel"
								required
								maxLength={32}
								defaultValue={customer?.phone ?? ""}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<label className="text-sm font-medium text-foreground sm:col-span-2">
							Street address
							<input
								name="address_line_1"
								autoComplete="address-line1"
								required
								maxLength={255}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<label className="text-sm font-medium text-foreground sm:col-span-2">
							Apartment, suite or landmark{" "}
							<span className="font-normal text-muted-foreground">(optional)</span>
							<input
								name="address_line_2"
								autoComplete="address-line2"
								maxLength={255}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<label className="text-sm font-medium text-foreground">
							City / town
							<input
								name="city"
								autoComplete="address-level2"
								required
								maxLength={120}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<label className="text-sm font-medium text-foreground">
							Region
							<input
								name="state"
								autoComplete="address-level1"
								maxLength={120}
								className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
							/>
						</label>
						<input type="hidden" name="country" value="GH" />
					</div>
					<p className="text-xs leading-5 text-muted-foreground">
						We’ll show delivery options for your address before you place the order.
					</p>
					<button
						type="submit"
						disabled={preparing}
						className="w-full rounded-button bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-85 disabled:cursor-wait disabled:opacity-60"
					>
						{preparing ? "Checking delivery…" : "Continue to delivery"}
					</button>
				</form>
			)}
		</div>
	);
}
