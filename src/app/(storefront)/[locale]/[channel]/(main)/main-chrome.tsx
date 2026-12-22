import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Headphones, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { buildStorefrontPath } from "@/lib/storefront-path";

type BrowseRouteParams = Promise<{ locale: string; channel: string }>;

export function MainChrome({ params, children }: { params: BrowseRouteParams; children: ReactNode }) {
	return (
		<div className="flex min-h-screen flex-col">
			<Suspense fallback={<HeaderFallback />}>
				<StoreHeader params={params} />
			</Suspense>
			<main className="flex-1">{children}</main>
			<footer className="border-t border-border bg-secondary">
				<div className="container-content flex flex-col gap-3 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
					<p className="font-medium text-foreground">{brandConfig.siteName}</p>
					<p>{brandConfig.tagline}</p>
				</div>
			</footer>
		</div>
	);
}

async function StoreHeader({ params }: { params: BrowseRouteParams }) {
	const { locale, channel } = await params;
	const homePath = buildStorefrontPath(locale, channel);
	const productsPath = buildStorefrontPath(locale, channel, "/products");
	const cartPath = buildStorefrontPath(locale, channel, "/cart");

	return (
		<header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
			<div className="border-b border-border/70 bg-primary text-primary-foreground">
				<div className="container-content flex h-9 items-center justify-between text-xs">
					<p className="hidden items-center gap-2 sm:flex">
						<Headphones className="h-3.5 w-3.5" />
						Customer care: ready when you need us
					</p>
					<div className="flex w-full items-center justify-between gap-5 sm:w-auto">
						<span>Fast local delivery</span>
						<Link href={cartPath} className="font-semibold hover:underline">
							Track order
						</Link>
					</div>
				</div>
			</div>
			<div className="container-content flex min-h-20 items-center gap-3 py-3 sm:gap-5">
				<Link
					href={productsPath}
					className="flex h-10 w-10 items-center justify-center rounded-md border border-border md:hidden"
					aria-label="Browse categories"
				>
					<Menu className="h-5 w-5" />
				</Link>
				<Link href={homePath} className="shrink-0">
					<span className="block text-xl font-bold tracking-tight text-foreground sm:text-2xl">
						{brandConfig.siteName}
					</span>
				</Link>
				<form action={productsPath} role="search" className="ml-auto hidden max-w-xl flex-1 md:block">
					<label htmlFor="store-search" className="sr-only">
						Search products
					</label>
					<div className="flex h-11 overflow-hidden rounded-button border border-border bg-secondary focus-within:border-primary">
						<input
							id="store-search"
							type="search"
							name="q"
							placeholder="Search products"
							className="min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none"
						/>
						<button
							type="submit"
							className="flex w-12 items-center justify-center bg-primary text-primary-foreground"
							aria-label="Search"
						>
							<Search className="h-5 w-5" />
						</button>
					</div>
				</form>
				<div className="flex items-center gap-1 sm:gap-2">
					<Link
						href={buildStorefrontPath(locale, channel, "/account")}
						aria-label="Account"
						className="flex h-10 items-center gap-2 px-2 text-sm font-medium"
					>
						<UserRound className="h-5 w-5" />
						<span className="hidden md:inline">Account</span>
					</Link>
					<Link
						href={cartPath}
						className="relative flex h-10 items-center gap-2 rounded-button px-2 text-sm font-semibold"
					>
						<ShoppingCart className="h-5 w-5" />
						<span className="hidden sm:inline">Cart</span>
					</Link>
				</div>
			</div>
			<form action={productsPath} role="search" className="container-content pb-3 md:hidden">
				<label htmlFor="store-search-mobile" className="sr-only">
					Search products
				</label>
				<div className="flex h-11 overflow-hidden rounded-button border border-border bg-secondary">
					<input
						id="store-search-mobile"
						type="search"
						name="q"
						placeholder="Search products"
						className="min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none"
					/>
					<button
						type="submit"
						className="flex w-12 items-center justify-center bg-primary text-primary-foreground"
						aria-label="Search"
					>
						<Search className="h-5 w-5" />
					</button>
				</div>
			</form>
			<div className="border-t border-border">
				<div className="container-content flex h-11 items-center gap-6 overflow-x-auto text-sm">
					<button
						type="button"
						className="flex h-full shrink-0 items-center gap-2 border-r border-border pr-5 font-semibold text-foreground"
					>
						<Menu className="h-4 w-4" />
						Categories
					</button>
					<nav aria-label="Main navigation" className="flex min-w-max items-center gap-6">
						<Link href={homePath} className="font-semibold text-primary">
							Home
						</Link>
						<Link href={productsPath} className="text-muted-foreground hover:text-foreground">
							Shop
						</Link>
						<Link
							href={`${productsPath}?sort=featured`}
							className="text-muted-foreground hover:text-foreground"
						>
							Featured
						</Link>
						<Link
							href={`${productsPath}?sort=newest`}
							className="text-muted-foreground hover:text-foreground"
						>
							New arrivals
						</Link>
					</nav>
				</div>
			</div>
		</header>
	);
}

function HeaderFallback() {
	return (
		<header aria-hidden="true" className="border-b border-border">
			<div className="h-9 bg-primary" />
			<div className="container-content h-20" />
			<div className="h-11 border-t border-border" />
		</header>
	);
}
