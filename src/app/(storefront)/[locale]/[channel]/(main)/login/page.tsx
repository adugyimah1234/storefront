import { Suspense } from "react";
import { CustomerAuthForm } from "@/ui/components/knb-store/customer-auth-form";

export const metadata = {
	title: "Sign in",
	description: "Sign in to review your KNB Market orders and account.",
};

export default function LoginPage({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	return (
		<Suspense fallback={<AuthPageFallback />}>
			<LoginContent params={params} />
		</Suspense>
	);
}

async function LoginContent({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	const { locale, channel } = await params;
	return <CustomerAuthForm mode="login" locale={locale} channel={channel} />;
}

function AuthPageFallback() {
	return (
		<div aria-hidden="true" className="container-content grid min-h-[70svh] items-center py-10">
			<div className="ml-auto h-[28rem] w-full max-w-lg animate-pulse rounded-card bg-secondary" />
		</div>
	);
}
