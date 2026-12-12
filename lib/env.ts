import "server-only";

// Server-side secrets. Never import this file from a client component.
function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}. See .env.example.`);
  return v;
}

export const env = {
  stringKey: () => need("STRING_API_KEY"),
  socrataToken: () => process.env.SOCRATA_APP_TOKEN || undefined,
  biltCheckoutSecret: () => need("BILT_CHECKOUT_CLIENT_SECRET"),
  whopKey: () => need("WHOP_API_KEY"),
};
