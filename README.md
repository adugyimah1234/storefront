# KNB Market storefront

KNB Market is a Next.js storefront for the Laravel POS and retail backend in `../knb/backend`.
The shopper-facing catalogue, cart, checkout, payment handoff, customer accounts, and order-status
pages use the Laravel API; Saleor credentials are not used by those flows. The UI is built on the Saleor Paper
template, whose upstream architecture and licence files are retained.

## Local setup

1. Run the Laravel backend and configure its database and `MARKETPLACE_API_KEY`.
2. Set the storefront environment:

   ```env
   KNB_API_URL=http://127.0.0.1:8000
   RETAIL_MARKETPLACE_API_KEY=the-same-server-side-key-as-the-backend
   NEXT_PUBLIC_DEFAULT_CHANNEL=default-channel
   STOREFRONT_CHANNELS=default-channel
   NEXT_PUBLIC_DEFAULT_LOCALE=en
   NEXT_PUBLIC_STOREFRONT_LOCALES=en
   ```

   `KNB_API_URL` is the backend origin (without `/api`). Keep
   `RETAIL_MARKETPLACE_API_KEY` private; it is only sent from Next.js server code.

3. Ensure the Next.js server can reach the Laravel backend and run:

   ```powershell
   pnpm install --frozen-lockfile
   pnpm dev
   ```

## Shopper API flow

- `GET /api/marketplace/products` and `GET /api/marketplace/products/{slug-or-id}` provide the
  public catalogue. Requests include the server-only `X-Marketplace-Key`.
- `GET /api/store/v1/cart` creates a cart. Next.js stores its token in an HttpOnly cookie and
  uses `X-Cart-Token` for add/update/remove item, coupon, address, and delivery-rate requests.
- `POST /api/store/v1/customer/register` and `/customer/login` create customer-only Sanctum
  sessions. The storefront keeps the session token in an HttpOnly cookie, separate from staff
  sign-in. Signed-in customers can view their profile and marketplace order history; guest
  checkout remains available.
- Authenticated checkout links new purchases to the signed-in customer. Existing guest purchases
  are not automatically claimed by matching an email address.
- `POST /api/store/v1/checkout` creates a pending sale. Next.js then calls
  `GET /api/marketplace/payment-provider` to show the enabled default provider and its fee
  disclosure, then calls `POST /api/marketplace/orders/{trackingToken}/payment` and redirects
  to the configured provider.
- Paystack returns to `/checkout/complete` with its reference; ExpressPay returns with its
  invoice token. Next.js sends either value to
  `POST /api/marketplace/orders/{trackingToken}/payment/verify`. The Laravel server verifies
  the transaction and order amount before reporting it as paid. ExpressPay uses its server-side
  token query because a public webhook specification was not available. Keep the tracking token
  in the server-managed HttpOnly cookie and keep the marketplace key out of browser code.
- `/order/{trackingToken}` reads `GET /api/marketplace/orders/{trackingToken}` for the
  payment and delivery status.

Configure at least one enabled default payment-provider integration and delivery zones/rates in
the Laravel dashboard before testing a physical order. For Paystack and ExpressPay, configure the storefront return URL as
`https://your-storefront/checkout/complete`; additionally register the Paystack webhook URL in
the Paystack dashboard. Set each provider's fee disclosure from its merchant agreement. The
disclosure is shown to shoppers but is informational and does not add a checkout surcharge.
ExpressPay's public GHS 10 transfer cap is not a merchant checkout fee; ask ExpressPay's merchant
team for your acquiring rates. Use test credentials first. Paystack's server API requires
transaction initialization and verification with the merchant secret key; the browser redirect
alone is never considered proof of payment. See the [Paystack transaction API](https://paystack.com/docs/api/transaction/),
[verification guidance](https://paystack.com/docs/payments/verify-payments/), and
[webhook guidance](https://paystack.com/docs/payments/webhooks/). ExpressPay API references are
the [merchant-direct overview](https://expresspaygh.com/developers/docs/accept-payments/merchant-direct-api)
and [official PHP SDK](https://github.com/expresspaygh/expresspay-php-sdk). GRA E-VAT submission is
intentionally not connected; configure it in the backend once the company has credentials and
official API details.

## Current storefront scope

Product listing, detail, search, cart, delivery selection, checkout, payment handoff, and order
tracking use Laravel. Customers can create an account, sign in, and view orders placed while signed
in; guest checkout is also supported. The backend's `/api/auth/login` endpoint authenticates staff
and must not be used as customer authentication. Category URLs filter the Laravel catalogue;
legacy Saleor collection URLs return to the catalogue.

Saved address management, email verification, and password recovery are not yet part of the
customer account flow. Other template-provided Saleor account, content, and administration
surfaces are not part of the KNB shopper experience; do not expose them as KNB features until
equivalent customer-facing Laravel APIs are implemented.
