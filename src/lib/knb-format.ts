export function formatKnbMoney(amount: string | number, currency = "GHS", locale = "en-GH"): string {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).format(Number(amount));
}
