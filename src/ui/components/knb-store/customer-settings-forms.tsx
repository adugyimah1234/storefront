"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
	updateCustomerPassword,
	updateCustomerProfile,
	type CustomerSettingsState,
} from "@/app/storefront-customer-actions";
import type { StorefrontCustomer } from "@/lib/storefront-customer";

export function CustomerSettingsForms({ customer }: { customer: StorefrontCustomer }) {
	const router = useRouter();
	const [profileState, profileAction, profilePending] = useActionState<CustomerSettingsState, FormData>(
		updateCustomerProfile,
		{},
	);
	const [passwordState, passwordAction, passwordPending] = useActionState<CustomerSettingsState, FormData>(
		updateCustomerPassword,
		{},
	);

	useEffect(() => {
		if (profileState.success) router.refresh();
	}, [profileState.success, router]);

	return (
		<div className="mt-7 grid gap-6 lg:grid-cols-2">
			<section className="rounded-card border border-border bg-card p-5 sm:p-7">
				<p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Personal details</p>
				<h2 className="mt-2 text-xl font-bold">Profile</h2>
				<form action={profileAction} className="mt-5 space-y-4">
					{profileState.error ? (
						<p role="alert" className="text-sm text-destructive">
							{profileState.error}
						</p>
					) : null}
					{profileState.success ? (
						<p role="status" className="text-sm text-success">
							{profileState.success}
						</p>
					) : null}
					<label className="block text-sm font-semibold">
						Full name
						<input
							name="name"
							defaultValue={customer.name}
							required
							maxLength={255}
							autoComplete="name"
							className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
						/>
					</label>
					<label className="block text-sm font-semibold">
						Email address
						<input
							value={customer.email}
							readOnly
							className="mt-2 h-11 w-full rounded-md border border-border bg-secondary px-3 font-normal text-muted-foreground"
						/>
						<span className="mt-1 block text-xs font-normal text-muted-foreground">
							Contact support to change your sign-in email.
						</span>
					</label>
					<label className="block text-sm font-semibold">
						Phone number
						<input
							name="phone"
							type="tel"
							defaultValue={customer.phone ?? ""}
							required
							maxLength={32}
							autoComplete="tel"
							className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
						/>
					</label>
					<button
						type="submit"
						disabled={profilePending}
						className="rounded-button bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
					>
						{profilePending ? "Saving..." : "Save profile"}
					</button>
				</form>
			</section>

			<section className="rounded-card border border-border bg-card p-5 sm:p-7">
				<p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Security</p>
				<h2 className="mt-2 text-xl font-bold">Change password</h2>
				<form action={passwordAction} className="mt-5 space-y-4">
					{passwordState.error ? (
						<p role="alert" className="text-sm text-destructive">
							{passwordState.error}
						</p>
					) : null}
					{passwordState.success ? (
						<p role="status" className="text-sm text-success">
							{passwordState.success}
						</p>
					) : null}
					<label className="block text-sm font-semibold">
						Current password
						<input
							name="current_password"
							type="password"
							required
							autoComplete="current-password"
							className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
						/>
					</label>
					<label className="block text-sm font-semibold">
						New password
						<input
							name="password"
							type="password"
							required
							minLength={10}
							autoComplete="new-password"
							className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
						/>
					</label>
					<label className="block text-sm font-semibold">
						Confirm new password
						<input
							name="password_confirmation"
							type="password"
							required
							minLength={10}
							autoComplete="new-password"
							className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 font-normal"
						/>
					</label>
					<button
						type="submit"
						disabled={passwordPending}
						className="rounded-button bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
					>
						{passwordPending ? "Updating..." : "Update password"}
					</button>
				</form>
			</section>
		</div>
	);
}
