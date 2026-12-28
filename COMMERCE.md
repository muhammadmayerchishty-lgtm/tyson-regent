# TYSON production setup

Set server environment variables in the hosting project and redeploy. Never commit secrets.

- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN for a dedicated private Upstash database. KV_REST_API_URL and KV_REST_API_TOKEN also work. Disable eviction and enable backups.
- OWNER_PASSWORD must be a fresh long random password. The previous client-side value is public in Git history. Sign in at /owner.html with admin@tysonorion.pk.
- OWNER_WHATSAPP in full international digits without +. Verify the recipient before use.
- BANK_DETAILS contains public transfer instructions only. Reconcile transfers and COD receipts before marking paid.
- STRIPE_SECRET_KEY, STORE_URL (HTTPS origin without trailing slash), STRIPE_WEBHOOK_SECRET. Subscribe /api/stripe to checkout.session.completed. Use separate test credentials and storage for staging. Verify hosted checkout, wallet eligibility, webhook delivery without customer return and reconciliation before live use.
- For optional owner alerts configure WA_VERSION, WA_PHONE_ID, WA_TOKEN and WA_TEMPLATE for an approved en_US WhatsApp Business template with four text parameters in order (customer name, order ID, products, total). Alerts are best effort. Check function logs for failures.
- Protect login and checkout with rate limits before accepting public traffic. Review shipping, taxes, privacy and delivery terms. Totals currently use listed USD prices only. No courier integration.

Run npm test then node orders.test.js. The latter uses in-memory storage and simulated payment events. No external calls.
