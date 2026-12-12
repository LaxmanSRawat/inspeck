# Bilt Checkout (staging) cheat sheet

Source: https://developers.bilt.com/docs/#checkout-sdk/description/quick-start (OpenAPI: https://developers.bilt.com/docs/specs/checkout-sdk.yml). Server-side only.

1. **Token:** `POST https://staging.biltrewards.com/realms/enterprise-partner/protocol/openid-connect/token`, form body `grant_type=client_credentials`, `client_id`, `client_secret`. Token lasts about 15 min; cache it.
2. **Create hosted session:** `POST https://staging.partnerapi.biltrewards.com/partner/checkout/v1/checkout-sessions` with `Authorization: Bearer`, `Idempotency-Key: <uuid>`, JSON:
   `{ integratorCustomerId, orderId, lineItems: [{ integratorSkuId, title, lineItemType: "PRODUCT", quantity, unitPriceCents, amountCents, currency: "USD" }], redirectOverrides: { paymentSuccess, sessionCancel, sessionExpired }, metadata }`.
   Returns `data.sessionId`, `data.launchCode` (single use, about 5 min), `status: OPEN`. Redirect URLs must be https or `http://localhost:<port>`.
3. **Send the user to:** `https://staging.biltrewards.com/checkout/{sessionId}#launchCode={launchCode}`. Pay with a staging test card from the docs page.
4. **Confirm:** `GET .../partner/checkout/v1/checkout-sessions/{sessionId}` → `status: COMPLETED`. Webhooks (`checkout.session.completed`, Standard Webhooks, Ed25519 `whpk_` key) need endpoint registration with Bilt, so for the hackathon we confirm with the session read after the success redirect.

Gaps to note: webhook endpoint registration is an onboarding step with Bilt (no self-serve); if `integratorCustomerId` must map to a linked Bilt member, guest checkout can still 404 `CUSTOMER_NOT_FOUND`.
