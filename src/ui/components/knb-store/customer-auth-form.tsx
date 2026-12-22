"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { registerCustomer, signInCustomer, type CustomerAuthState } from "@/app/storefront-customer-actions";
import { buildStorefrontPath } from "@/lib/storefront-path";

export function CustomerAuthForm({
	mode,
	locale,
	channel,
}: {
	mode: "login" | "register";
	locale: string;
	channel: string;
}) {
	const action = mode === "register" ? registerCustomer : signInCustomer;
	const [state, formAction, pending] = useActionState<CustomerAuthState, FormData>(action, {});
	const otherPath = buildStorefrontPath(locale, channel, mode === "register" ? "/login" : "/signup");
	const isRegister = mode === "register";

	return (
		<div className="container-content grid min-h-[70svh] items-center gap-10 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
			<section className="hidden rounded-card bg-foreground p-10 text-background lg:block">
				<p className="text-xs font-bold uppercase tracking-[0.2em] text-background/60">KNB Market account</p>
				<h2 className="mt-5 max-w-md text-display font-bold leading-[1.02] tracking-tight">
					Good shopping, all in one place.
				</h2>
				<p className="mt-5 max-w-md text-base leading-7 text-background/70">
					Keep track of your orders, delivery updates and account details from one secure place.
				</p>
				<ul className="mt-9 space-y-4 text-sm text-background/80">
					<li className="flex items-center gap-3">
						<LockKeyhole className="h-4 w-4 text-primary" /> Private order history
					</li>
					<li className="flex items-center gap-3">
						<Phone className="h-4 w-4 text-primary" /> Delivery updates in one place
					</li>
					<li className="flex items-center gap-3">
						<UserRound className="h-4 w-4 text-primary" /> Faster checkout next time
					</li>
				</ul>
			</section>

			<section className="mx-auto w-full max-w-lg rounded-card border border-border bg-card p-6 shadow-card sm:p-9">
				<p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
					{isRegister ? "Create your account" : "Welcome back"}
				</p>
				<h1 className="mt-2 text-h2 font-bold tracking-tight">
					{isRegister ? "Join KNB Market" : "Sign in to your account"}
				</h1>
				<p className="mt-2 text-sm text-muted-foreground">
					{isRegister
						? "Create an account to keep your orders together."
						: "Access your orders and account details."}
				</p>

				<form action={formAction} className="mt-7 space-y-4">
					<input type="hidden" name="locale" value={locale} />
					<input type="hidden" name="channel" value={channel} />
					{state.error ? (
						<div
							role="alert"
							className="rounded-md border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
						>
							{state.error}
						</div>
					) : null}
					{isRegister ? (
						<>
							<Field
								id="customer-name"
								name="name"
								label="Full name"
								type="text"
								placeholder="Your name"
								autoComplete="name"
								icon={<UserRound className="h-4 w-4" />}
								required
							/>
							<Field
								id="customer-phone"
								name="phone"
								label="Phone number"
								type="tel"
								placeholder="+233 ..."
								autoComplete="tel"
								icon={<Phone className="h-4 w-4" />}
								required
							/>
						</>
					) : null}
					<Field
						id="customer-email"
						name="email"
						label="Email address"
						type="email"
						placeholder="you@example.com"
						autoComplete="email"
						icon={<Mail className="h-4 w-4" />}
						required
					/>
					<Field
						id="customer-password"
						name="password"
						label="Password"
						type="password"
						placeholder={isRegister ? "At least 10 characters" : "Your password"}
						autoComplete={isRegister ? "new-password" : "current-password"}
						icon={<LockKeyhole className="h-4 w-4" />}
						required
						minLength={isRegister ? 10 : undefined}
					/>
					{isRegister ? (
						<Field
							id="customer-password-confirmation"
							name="password_confirmation"
							label="Confirm password"
							type="password"
							placeholder="Enter your password again"
							autoComplete="new-password"
							icon={<LockKeyhole className="h-4 w-4" />}
							required
							minLength={10}
						/>
					) : null}
					<button
						type="submit"
						disabled={pending}
						className="h-12 w-full rounded-button bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{pending
							? isRegister
								? "Creating account..."
								: "Signing in..."
							: isRegister
								? "Create account"
								: "Sign in"}
					</button>
				</form>
				<p className="mt-6 text-center text-sm text-muted-foreground">
					{isRegister ? "Already have an account?" : "New to KNB Market?"}{" "}
					<Link href={otherPath} className="font-bold text-primary hover:underline">
						{isRegister ? "Sign in" : "Create an account"}
					</Link>
				</p>
				<p className="mt-5 border-t border-border pt-5 text-center text-xs text-muted-foreground">
					You can still shop and check out as a guest.
					<Link
						href={buildStorefrontPath(locale, channel, "/products")}
						className="ml-1 font-semibold text-primary hover:underline"
					>
						Continue shopping
					</Link>
				</p>
			</section>
		</div>
	);
}

function Field({
	id,
	name,
	label,
	type,
	placeholder,
	autoComplete,
	icon,
	required,
	minLength,
}: {
	id: string;
	name: string;
	label: string;
	type: string;
	placeholder: string;
	autoComplete: string;
	icon: ReactNode;
	required: boolean;
	minLength?: number;
}) {
	return (
		<div className="space-y-1.5">
			<label htmlFor={id} className="text-sm font-semibold">
				{label}
			</label>
			<div className="relative">
				<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
					{icon}
				</span>
				<input
					id={id}
					name={name}
					type={type}
					placeholder={placeholder}
					autoComplete={autoComplete}
					required={required}
					minLength={minLength}
					className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
				/>
			</div>
		</div>
	);
}
