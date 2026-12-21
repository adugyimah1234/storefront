import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { getOrder, knbRequest, KnbApiError, type KnbOrder } from "@/lib/knb-api";

type PaymentResult = KnbOrder & {
	payment_status?: string | null;
	reference?: string;
};

type Props = {
	searchParams: Promise<{ reference?: string; trxref?: string; token?: string }>;
};

export default async function CheckoutCompletePage({ searchParams }: Props) {
	return (
		<Suspense
			fallback={
				<main className="mx-auto min-h-[70vh] max-w-2xl px-5 py-16">
					<div className="h-80 animate-pulse rounded-2xl bg-muted" />
				</main>
			}
		>
			<PaymentCompletionContent searchParams={searchParams} />
		</Suspense>
	);
}

async function PaymentCompletionContent({ searchParams }: Props) {
	await connection();
	const { reference, trxref, token } = await searchParams;
	const cookieStore = await cookies();
	const trackingToken = cookieStore.get("knb_last_order")?.value;
	const paymentReference = token ?? reference ?? trxref;
	let result: PaymentResult | null = null;
	let verificationError: string | null = null;

	if (trackingToken) {
		try {
			if (reference && trxref && reference !== trxref) {
				throw new Error("The returned payment references do not match.");
			}
			if (token && (reference || trxref) && token !== (reference ?? trxref)) {
				throw new Error("The returned payment references do not match.");
			}
			if (paymentReference) {
				const response = await knbRequest<PaymentResult>(
					`marketplace/orders/${encodeURIComponent(trackingToken)}/payment/verify`,
					{ method: "POST", body: { reference: paymentReference } },
				);
				result = response.data;
			} else {
				result = await getOrder(trackingToken);
			}
		} catch (error) {
			verificationError =
				error instanceof KnbApiError
					? error.message
					: error instanceof Error
						? error.message
						: "Payment status is not available yet.";
		}
	}

	const paid = result?.payment_status === "paid" || result?.status === "paid";
	const failed = result?.payment_status === "failed";
	const review = result?.payment_status === "needs_review";
	const retryHref = paymentReference
		? `/checkout/complete?${token ? "token" : "reference"}=${encodeURIComponent(paymentReference)}`
		: "/checkout/complete";

	return (
		<main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-5 py-16">
			<section className="w-full rounded-2xl border bg-card p-7 shadow-sm sm:p-10">
				<p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
					KNB Market · Order payment
				</p>
				<h1 className="mt-4 text-3xl font-semibold tracking-tight">
					{paid
						? "Payment confirmed"
						: failed
							? "Payment was not completed"
							: review
								? "Payment needs a review"
								: "Checking your payment"}
				</h1>
				<p className="mt-3 text-muted-foreground">
					{paid
						? "Your payment has been verified by the store. We’ll keep you updated as your order is prepared."
						: failed
							? "The payment provider did not confirm a successful payment. Your order remains unpaid."
							: review
								? "We received a payment response that needs staff review. Please contact the store before trying to pay again."
								: "Your order is saved, but payment confirmation can take a moment. This page checks directly with the store’s payment service."}
				</p>

				{result?.sale_number && (
					<div className="mt-7 grid gap-3 rounded-xl bg-muted/60 p-4 sm:grid-cols-2">
						<div>
							<p className="text-xs text-muted-foreground">Order number</p>
							<p className="mt-1 font-mono text-sm font-medium">{result.sale_number}</p>
						</div>
						<div>
							<p className="text-xs text-muted-foreground">Payment status</p>
							<p className="mt-1 text-sm font-medium capitalize">
								{(result.payment_status ?? result.status ?? "pending").replaceAll("_", " ")}
							</p>
						</div>
					</div>
				)}

				{verificationError && (
					<p role="status" className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
						{verificationError}
					</p>
				)}

				<div className="mt-8 flex flex-wrap gap-3">
					{!paid && !failed && !review && trackingToken && (
						<Link
							href={retryHref}
							className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
						>
							Check payment status
						</Link>
					)}
					{trackingToken && result?.sale_number && (
						<Link
							href={`/order/${encodeURIComponent(trackingToken)}`}
							className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
						>
							Track order
						</Link>
					)}
					<Link
						href="/"
						className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
					>
						Return to store
					</Link>
				</div>
				{!trackingToken && (
					<p className="mt-5 text-sm text-muted-foreground">
						This browser has no recent order to verify. If you have been charged, contact the store with your
						payment reference.
					</p>
				)}
			</section>
		</main>
	);
}
