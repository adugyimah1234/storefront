import { Suspense } from "react";
import { CustomerAuthForm } from "@/ui/components/knb-store/customer-auth-form";

export const metadata = {
	title: "Create your account",
	description: "Create a KNB Market account to keep your orders and account details together.",
};

export default function SignupPage({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	return (
		<Suspense fallback={<AuthPageFallback />}>
			<SignupContent params={params} />
		</Suspense>
	);
}

async function SignupContent({ params }: { params: Promise<{ locale: string; channel: string }> }) {
	const { locale, channel } = await params;
	return <CustomerAuthForm mode="register" locale={locale} channel={channel} />;
}

function AuthPageFallback() {
	return (
		<div aria-hidden="true" className="container-content grid min-h-[70svh] items-center py-10">
			<div className="ml-auto h-[28rem] w-full max-w-lg animate-pulse rounded-card bg-secondary" />
		</div>
	);
}
