import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CustomerSettingsForms } from "@/ui/components/knb-store/customer-settings-forms";
import { getStorefrontCustomer } from "@/lib/storefront-customer";
import { buildStorefrontPath } from "@/lib/storefront-path";

export const metadata = {
	title: "Account settings",
	description: "Update your KNB Market profile and password.",
};

export default function AccountSettingsPage({
	params,
}: {
	params: Promise<{ locale: string; channel: string }>;
}) {
	return (
		<Suspense fallback={<SettingsFallback />}>
			<SettingsContent params={params} />
		</Suspense>
	);
}

async function SettingsContent({ params }: { params: Promise<{ locale: string; channel: string }> }) {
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
			<p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-primary">Manage your account</p>
			<h1 className="mt-2 text-h1 font-bold tracking-tight">Account settings</h1>
			<CustomerSettingsForms customer={account.customer} />
		</div>
	);
}

function SettingsFallback() {
	return (
		<div aria-hidden="true" className="container-content py-12">
			<div className="h-96 animate-pulse rounded-card bg-secondary" />
		</div>
	);
}
