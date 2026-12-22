import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { CustomerAccountContent } from "./customer-account-content";
import { getStorefrontCustomer } from "@/lib/storefront-customer";
import { buildStorefrontPath } from "@/lib/storefront-path";

export const metadata = {
	title: "Your account",
	description: "Manage your KNB Market account and order history.",
};

export default function AccountPage({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	return (
		<Suspense fallback={<AccountFallback />}>
			<AccountContent params={params} />
		</Suspense>
	);
}

async function AccountContent({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	await connection();
	const { locale, channel } = await params;
	const account = await getStorefrontCustomer();
	if (!account) redirect(buildStorefrontPath(locale, channel, "/login"));
	return <CustomerAccountContent {...account} locale={locale} channel={channel} />;
}

function AccountFallback() {
	return (
		<div aria-hidden="true" className="container-content py-12">
			<div className="h-64 animate-pulse rounded-card bg-secondary" />
		</div>
	);
}
