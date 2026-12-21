import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { brandConfig } from "@/config/brand";
import { getProducts } from "@/lib/knb-api";
import { buildStorefrontPath } from "@/lib/storefront-path";
import { KnbProductCard } from "@/ui/components/knb-store/product-card";

export const metadata = {
	description: brandConfig.description,
};

type HomeParams = Promise<{ locale: string; channel: string }>;

export default function Page({ params }: { params: HomeParams }) {
	return (
		<Suspense fallback={<HomeSkeleton />}>
			<HomeContent params={params} />
		</Suspense>
	);
}

async function HomeContent({ params }: { params: HomeParams }) {
	await connection();
	const { locale, channel } = await params;
	const productsPath = buildStorefrontPath(locale, channel, "/products");
	const featuredPage = await getProducts(new URLSearchParams({ featured: "1", per_page: "8" }));
	const products = featuredPage.data.length
		? featuredPage.data
		: (await getProducts(new URLSearchParams({ per_page: "8", sort: "newest" }))).data;

	return (
		<>
			<section className="relative overflow-hidden bg-foreground text-background">
				<div className="container-content grid min-h-[min(74svh,48rem)] items-center gap-8 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
					<div className="relative z-10 max-w-2xl">
						<p className="text-eyebrow font-semibold uppercase tracking-[0.24em] text-background/65">
							Your neighbourhood provisions store
						</p>
						<h1 className="mt-5 max-w-xl text-balance text-display font-semibold leading-[0.98] tracking-[-0.045em]">
							Good things for the everyday.
						</h1>
						<p className="mt-6 max-w-lg text-base leading-7 text-background/75 sm:text-lg">
							Shop pantry staples, household essentials and the little things that make home feel like home.
						</p>
						<div className="mt-9 flex flex-wrap items-center gap-4">
							<Link
								href={productsPath}
								className="rounded-button bg-background px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-background/85"
							>
								Shop all provisions
							</Link>
							<span className="text-xs uppercase tracking-[0.16em] text-background/60">
								Simple shopping · local service
							</span>
						</div>
					</div>
					<div className="relative min-h-64 overflow-hidden rounded-card border border-background/15 bg-background/5 p-7 sm:min-h-80 lg:min-h-[25rem]">
						<div className="absolute -right-10 -top-14 h-64 w-64 rounded-full border border-background/15" />
						<div className="absolute -right-1 top-4 h-44 w-44 rounded-full border border-background/20" />
						<div className="absolute bottom-0 left-0 h-1/2 w-full bg-gradient-to-t from-background/10 to-transparent" />
						<div className="relative flex h-full min-h-64 flex-col justify-between sm:min-h-80">
							<p className="text-xs uppercase tracking-[0.18em] text-background/65">The KNB Market edit</p>
							<div className="max-w-sm">
								<p className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
									Stock up. Settle in.
								</p>
								<p className="mt-4 max-w-xs text-sm leading-6 text-background/70">
									Everyday picks, thoughtfully brought together for your home.
								</p>
							</div>
							<div className="flex items-center justify-between border-t border-background/20 pt-4 text-xs text-background/60">
								<span>{brandConfig.siteName}</span>
								<span>01 / EVERYDAY</span>
							</div>
						</div>
					</div>
				</div>
			</section>

			<section className="container-content py-16 sm:py-20">
				<div className="mb-9 flex flex-wrap items-end justify-between gap-4">
					<div>
						<p className="text-eyebrow font-semibold uppercase tracking-[0.2em] text-muted-foreground">
							Selected for you
						</p>
						<h2 className="mt-2 text-h2 font-semibold tracking-tight text-foreground">Popular provisions</h2>
					</div>
					<Link
						href={productsPath}
						className="text-sm font-semibold text-foreground underline underline-offset-4"
					>
						View the full shop
					</Link>
				</div>
				{products.length ? (
					<div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
						{products.map((product) => (
							<KnbProductCard key={product.id} product={product} locale={locale} channel={channel} />
						))}
					</div>
				) : (
					<p className="rounded-card border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
						Our online shelves are being stocked. Please check back soon.
					</p>
				)}
			</section>
		</>
	);
}

function HomeSkeleton() {
	return (
		<div aria-hidden="true">
			<div className="min-h-[min(74svh,48rem)] animate-pulse bg-foreground/90" />
			<div className="container-content grid grid-cols-2 gap-4 py-16 sm:grid-cols-4">
				{[0, 1, 2, 3].map((item) => (
					<div key={item} className="aspect-[4/3] rounded-card bg-secondary" />
				))}
			</div>
		</div>
	);
}
