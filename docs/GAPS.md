# Bilt Member MCP and Checkout gaps

Running list for the Bilt bonus points. Add each one as we hit it, with what we tried and the workaround.

1. **Member MCP redirect is fixed to http://localhost:45454/callback.** A deployed web app cannot complete sign-in on its own domain. Workaround: demo on localhost:45454; deployed site uses guest mode.
2. **Checkout is guest-only.** A move-in purchase cannot be tied back to the signed-in member (no points, no history).
3. **Checkout is single-merchant.** A move-in bundle spans movers, cleaners and insurers, but can only be sold as one merchant's line items; roommates cannot split one payment.
4. **The Member MCP has no building or listing data.** All property context comes from outside Bilt. (Confirm at probe time.)
