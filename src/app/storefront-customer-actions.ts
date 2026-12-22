"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { KnbApiError, knbRequest } from "@/lib/knb-api";
import { buildStorefrontPath } from "@/lib/storefront-path";

const CUSTOMER_COOKIE = "knb_customer_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export type CustomerAuthState = { error?: string };
export type CustomerSettingsState = { error?: string; success?: string };

type CustomerSession = {
	token: string;
	customer: { id: number; name: string; email: string; phone: string | null };
};

export async function signInCustomer(
	_previousState: CustomerAuthState,
	formData: FormData,
): Promise<CustomerAuthState> {
	const email = String(formData.get("email") ?? "")
		.trim()
		.toLowerCase();
	const password = String(formData.get("password") ?? "");
	if (!email || !password) return { error: "Enter your email and password." };

	try {
		const session = await knbRequest<CustomerSession>("store/v1/customer/login", {
			method: "POST",
			body: { email, password },
		});
		await saveCustomerSession(session.data.token);
	} catch (error) {
		if (error instanceof KnbApiError) return { error: error.message };
		throw error;
	}

	redirect(accountPath(formData));
}

export async function registerCustomer(
	_previousState: CustomerAuthState,
	formData: FormData,
): Promise<CustomerAuthState> {
	const name = String(formData.get("name") ?? "").trim();
	const email = String(formData.get("email") ?? "")
		.trim()
		.toLowerCase();
	const phone = String(formData.get("phone") ?? "").trim();
	const password = String(formData.get("password") ?? "");
	const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
	if (!name || !email || !phone || !password) {
		return { error: "Complete all fields to create your account." };
	}
	if (password.length < 10) {
		return { error: "Choose a password with at least 10 characters." };
	}
	if (password !== passwordConfirmation) {
		return { error: "The passwords do not match." };
	}

	try {
		const session = await knbRequest<CustomerSession>("store/v1/customer/register", {
			method: "POST",
			body: {
				name,
				email,
				phone,
				password,
				password_confirmation: passwordConfirmation,
			},
		});
		await saveCustomerSession(session.data.token);
	} catch (error) {
		if (error instanceof KnbApiError) return { error: error.message };
		throw error;
	}

	redirect(accountPath(formData));
}

export async function updateCustomerProfile(
	_previousState: CustomerSettingsState,
	formData: FormData,
): Promise<CustomerSettingsState> {
	const token = await storefrontSessionToken();
	if (!token) return { error: "Your session has expired. Sign in again." };
	const name = String(formData.get("name") ?? "").trim();
	const phone = String(formData.get("phone") ?? "").trim();
	if (!name || !phone) return { error: "Enter your name and phone number." };

	try {
		await knbRequest("store/v1/customer", {
			method: "PUT",
			headers: { Authorization: `Bearer ${token}` },
			body: { name, phone },
		});
		return { success: "Your profile has been updated." };
	} catch (error) {
		if (error instanceof KnbApiError) return { error: error.message };
		throw error;
	}
}

export async function updateCustomerPassword(
	_previousState: CustomerSettingsState,
	formData: FormData,
): Promise<CustomerSettingsState> {
	const token = await storefrontSessionToken();
	if (!token) return { error: "Your session has expired. Sign in again." };
	const currentPassword = String(formData.get("current_password") ?? "");
	const password = String(formData.get("password") ?? "");
	const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
	if (password.length < 10) return { error: "Choose a password with at least 10 characters." };
	if (password !== passwordConfirmation) return { error: "The new passwords do not match." };

	try {
		await knbRequest("store/v1/customer/password", {
			method: "PUT",
			headers: { Authorization: `Bearer ${token}` },
			body: {
				current_password: currentPassword,
				password,
				password_confirmation: passwordConfirmation,
			},
		});
		return { success: "Your password has been updated." };
	} catch (error) {
		if (error instanceof KnbApiError) return { error: error.message };
		throw error;
	}
}

export async function signOutCustomer(formData: FormData): Promise<void> {
	const cookieStore = await cookies();
	const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
	if (token) {
		try {
			await knbRequest("store/v1/customer/logout", {
				method: "POST",
				headers: { Authorization: `Bearer ${token}` },
			});
		} catch (error) {
			if (!(error instanceof KnbApiError) || error.status !== 401) throw error;
		}
	}
	cookieStore.delete(CUSTOMER_COOKIE);
	redirect(
		buildStorefrontPath(
			String(formData.get("locale") ?? "en"),
			String(formData.get("channel") ?? "default-channel"),
			"/login",
		),
	);
}

async function saveCustomerSession(token: string): Promise<void> {
	const cookieStore = await cookies();
	cookieStore.set(CUSTOMER_COOKIE, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: SESSION_MAX_AGE,
	});
}

async function storefrontSessionToken(): Promise<string | null> {
	return (await cookies()).get(CUSTOMER_COOKIE)?.value ?? null;
}

function accountPath(formData: FormData): string {
	return buildStorefrontPath(
		String(formData.get("locale") ?? "en"),
		String(formData.get("channel") ?? "default-channel"),
		"/account",
	);
}
