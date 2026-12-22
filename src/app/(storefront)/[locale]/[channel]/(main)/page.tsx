import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { brandConfig } from "@/config/brand";
import { getProducts } from "@/lib/knb-api";
import { formatKnbMoney } from "@/lib/knb-format";
import { buildStorefrontPath } from "@/lib/storefront-path";
import { KnbProductCard } from "@/ui/components/knb-store/product-card";
import { ArrowRight, Headphones, PackageOpen, ShieldCheck, Truck } from "lucide-react";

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
	const discoveryPage = await getProducts(new URLSearchParams({ per_page: "24", sort: "newest" }));
	const categories = Array.from(
		new Map(
			discoveryPage.data
				.filter((product) => product.category)
				.map((product) => [product.category!.slug, product.category!]),
		).values(),
	).slice(0, 8);
	const heroProduct = products.find((product) => product.images[0]) ?? products[0];
	const heroImage = heroProduct?.images[0];
	const featuredIds = new Set(products.map((product) => product.id));
	const flashProducts = discoveryPage.data.filter((product) => !featuredIds.has(product.id)).slice(0, 10);

	return (
		<>
			<section className="bg-secondary/70">
				<div className="container-content py-5 sm:py-7">
					<div className="relative overflow-hidden rounded-card bg-foreground text-background">
						<div className="absolute inset-y-0 right-0 w-[44%] bg-primary/30" />
						<div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-background/10" />
						<div className="relative grid min-h-[22rem] items-center gap-5 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_0.85fr] lg:px-14">
							<div className="relative z-10 max-w-xl">
								<p className="text-eyebrow font-bold uppercase tracking-[0.2em] text-background/65">
									Today&apos;s marketplace edit
								</p>
								<h1 className="mt-4 text-balance text-display font-bold leading-[0.98] tracking-[-0.05em]">
									Better finds.
									<br />
									Everyday prices.
								</h1>
								<p className="mt-5 max-w-md text-sm leading-6 text-background/70 sm:text-base">
									Discover useful essentials, popular picks and new arrivals delivered across the
									neighbourhood.
								</p>
								<div className="mt-7 flex flex-wrap gap-3">
									<Link
										href={productsPath}
										className="rounded-button bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
									>
										Shop all products
									</Link>
									<Link
										href={`${productsPath}?sort=newest`}
										className="rounded-button border border-background/25 px-5 py-3 text-sm font-semibold text-background transition hover:bg-background/10"
									>
										Explore new arrivals
									</Link>
								</div>
							</div>
							<div className="absolute bottom-4 right-4 h-[18rem] w-[42%] sm:relative sm:bottom-auto sm:right-auto sm:h-[22rem] sm:w-auto lg:block">
								{heroImage ? (
									// eslint-disable-next-line @next/next/no-img-element
									<img
										src={heroImage.url}
										alt={heroImage.alt || heroProduct?.name || "Featured product"}
										className="h-full w-full object-contain drop-shadow-2xl"
									/>
								) : (
									<div className="relative flex h-full items-center justify-center">
										<div className="absolute h-64 w-64 rounded-full border border-background/10 sm:h-80 sm:w-80" />
										<div className="absolute h-48 w-48 rounded-full border border-background/15 bg-primary/20 sm:h-64 sm:w-64" />
										<div className="relative flex aspect-square w-full max-w-64 flex-col items-center justify-center rounded-full border border-background/20 bg-background/10 p-7 text-center shadow-overlay backdrop-blur-sm">
											<PackageOpen className="mb-3 h-10 w-10 text-background/85" />
											<p className="text-xs font-bold uppercase tracking-[0.18em] text-background/65">
												{heroProduct?.category?.name ?? "New finds"}
											</p>
											<p className="mt-2 line-clamp-2 text-xl font-bold leading-tight text-background sm:text-2xl">
												{heroProduct?.name ?? "Discover something good"}
											</p>
											{heroProduct ? (
												<p className="mt-3 rounded-full bg-background px-4 py-1.5 text-sm font-bold text-primary">
													{formatKnbMoney(heroProduct.price, heroProduct.currency)}
												</p>
											) : null}
										</div>
										<span className="absolute bottom-5 right-0 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-card">
											Handpicked for you
										</span>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</section>

			<section className="container-content py-5 sm:py-7">
				<div className="grid grid-cols-2 divide-x divide-border border-y border-border md:grid-cols-4">
					{[
						{ icon: Truck, title: "Fast delivery", detail: "Across the neighbourhood" },
						{ icon: ShieldCheck, title: "Secure checkout", detail: "Protected payments" },
						{ icon: Headphones, title: "Helpful support", detail: "Real people, ready to help" },
						{ icon: ArrowRight, title: "Easy browsing", detail: "Find your next best buy" },
					].map(({ icon: Icon, title, detail }) => (
						<div key={title} className="flex items-center gap-3 px-3 py-4 sm:px-5">
							<Icon className="h-5 w-5 shrink-0 text-primary" />
							<div>
								<p className="text-xs font-bold sm:text-sm">{title}</p>
								<p className="hidden text-xs text-muted-foreground sm:block">{detail}</p>
							</div>
						</div>
					))}
				</div>
			</section>

			{categories.length ? (
				<section className="container-content py-8 sm:py-12">
					<div className="mb-6 flex items-end justify-between">
						<div>
							<p className="text-eyebrow font-bold uppercase tracking-[0.18em] text-primary">
								Browse departments
							</p>
							<h2 className="mt-2 text-h2 font-bold tracking-tight">Shop by category</h2>
						</div>
						<Link
							href={productsPath}
							className="hidden text-sm font-semibold text-primary sm:flex sm:items-center sm:gap-1"
						>
							View all <ArrowRight className="h-4 w-4" />
						</Link>
					</div>
					<div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
						{categories.map((category, index) => (
							<Link
								key={category.id ?? category.slug}
								href={`${productsPath}?category=${encodeURIComponent(category.slug)}`}
								className="group rounded-card border border-border bg-secondary p-4 text-center transition hover:-translate-y-1 hover:border-primary/40 hover:bg-background hover:shadow-card"
							>
								<div className="mx-auto flex aspect-square w-full max-w-24 items-center justify-center rounded-full bg-background text-2xl font-black text-primary shadow-sm">
									{String(index + 1).padStart(2, "0")}
								</div>
								<p className="mt-3 line-clamp-2 min-h-10 text-sm font-bold leading-tight text-foreground group-hover:text-primary">
									{category.name}
								</p>
							</Link>
						))}
					</div>
				</section>
			) : null}

			<section className="border-y border-border bg-background py-10 sm:py-14">
				<div className="container-content">
					<div className="mb-7 flex flex-wrap items-end justify-between gap-4">
						<div>
							<p className="text-eyebrow font-bold uppercase tracking-[0.18em] text-primary">
								Popular right now
							</p>
							<h2 className="mt-2 text-h2 font-bold tracking-tight text-foreground">Featured products</h2>
						</div>
						<Link href={productsPath} className="flex items-center gap-1 text-sm font-bold text-primary">
							View all <ArrowRight className="h-4 w-4" />
						</Link>
					</div>
					{products.length ? (
						<div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
							{products.map((product) => (
								<KnbProductCard key={product.id} product={product} locale={locale} channel={channel} />
							))}
						</div>
					) : (
						<p className="rounded-card border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
							Our online shelves are being stocked. Please check back soon.
						</p>
					)}
				</div>
			</section>

			{flashProducts.length ? (
				<section className="container-content py-10 sm:py-14">
					<div className="mb-7 flex flex-wrap items-end justify-between gap-4">
						<div>
							<p className="text-eyebrow font-bold uppercase tracking-[0.18em] text-primary">
								Fresh catalogue
							</p>
							<h2 className="mt-2 text-h2 font-bold tracking-tight">Discover more</h2>
						</div>
						<Link
							href={`${productsPath}?sort=newest`}
							className="flex items-center gap-1 text-sm font-bold text-primary"
						>
							New arrivals <ArrowRight className="h-4 w-4" />
						</Link>
					</div>
					<div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
						{flashProducts.map((product) => (
							<KnbProductCard key={product.id} product={product} locale={locale} channel={channel} />
						))}
					</div>
				</section>
			) : null}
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
