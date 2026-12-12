# Bilt Member MCP and Checkout gaps

Running list for the Bilt bonus points. Add each one as we hit it, with what we tried and the workaround.

1. **Member MCP redirect is fixed to http://localhost:45454/callback.** A deployed web app cannot complete sign-in on its own domain. Workaround: demo on localhost:45454; deployed site uses guest mode.
2. **Checkout is guest-only.** A move-in purchase cannot be tied back to the signed-in member (no points, no history).
3. **Checkout is single-merchant.** A move-in bundle spans movers, cleaners and insurers, but can only be sold as one merchant's line items; roommates cannot split one payment.
4. **The Member MCP has no building or listing data.** All property context comes from outside Bilt. (Confirm at probe time.)
5. **The staging checkout page is behind a Vercel "Protected Page" password.** Session creation works with our partner credentials, but a customer opening `staging.biltrewards.com/checkout/{sessionId}#launchCode=…` hits a password wall, so an end-to-end test payment needs a separate password from Bilt. Workaround: checkout opens in its own tab, our page polls the session read endpoint, and the block page shows the session's real status (OPEN vs COMPLETED).
6. **No self-serve webhook registration for Checkout.** The `checkout.session.*` webhooks need an endpoint registered with Bilt at onboarding, so a hackathon team can't receive them. We poll `GET /partner/checkout/v1/checkout-sessions/{id}` instead.
7. **Member MCP and Checkout don't connect.** A signed-in member (MCP) can't pass their identity into Checkout (guest only), so the move-in purchase earns no points and shows up nowhere in the member's Bilt account.
8. **The docs don't mention the staging password, and the buyer types aren't exposed to hackathon clients.** Checkout Studio (developers.bilt.com/playground) shows hosted sessions with a "Member" or "Customer" buyer type, but the hackathon client is guest-only. So the Member MCP sign-in can't carry over into checkout, even though the hosted page supports members.
