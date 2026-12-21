import { type ReactNode } from "react";
import Link from "next/link";
import { brandConfig } from "@/config/brand";
import { buildStorefrontPath } from "@/lib/storefront-path";

type BrowseRouteParams = Promise<{ locale: string; channel: string }>;

export async function MainChrome({ params, children }: { params: BrowseRouteParams; children: ReactNode }) {
	const { locale, channel } = await params;
	const homePath = buildStorefrontPath(locale, channel);
	const productsPath = buildStorefrontPath(locale, channel, "/products");
	const cartPath = buildStorefrontPath(locale, channel, "/cart");

	return (
		<div className="flex min-h-screen flex-col">
			<header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
				<div className="container-content flex min-h-16 flex-wrap items-center justify-between gap-4 py-3">
					<Link href={homePath} className="shrink-0 text-lg font-bold tracking-tight text-foreground">
						{brandConfig.siteName}
					</Link>
					<nav aria-label="Main navigation" className="flex items-center gap-5 text-sm">
						<Link
							href={productsPath}
							className="text-muted-foreground transition-colors hover:text-foreground"
						>
							Shop
						</Link>
						<Link
							href={cartPath}
							className="font-medium text-foreground transition-colors hover:text-muted-foreground"
						>
							Cart
						</Link>
					</nav>
					<form action={productsPath} role="search" className="order-3 w-full md:order-none md:w-auto">
						<label htmlFor="store-search" className="sr-only">
							Search products
						</label>
						<input
							id="store-search"
							type="search"
							name="q"
							placeholder="Search provisions"
							className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring md:w-64"
						/>
					</form>
				</div>
			</header>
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
