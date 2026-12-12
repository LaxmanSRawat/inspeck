// Move-in bundle catalog. Prices are sample prices for the hackathon (one staging merchant).
export type BundleItem = { sku: string; name: string; sub: string; cents: number; icon: "truck" | "sparkle" | "shield" | "wifi" | "key"; preset: boolean };

export const BUNDLE: BundleItem[] = [
  { sku: "movers-2br", name: "Movers", sub: "Two movers and a truck, up to 4 hours", cents: 64900, icon: "truck", preset: true },
  { sku: "deep-clean", name: "Move-in deep clean", sub: "Before your boxes arrive", cents: 18900, icon: "sparkle", preset: true },
  { sku: "renters-ins", name: "Renters insurance", sub: "First 3 months, $30k coverage", cents: 4500, icon: "shield", preset: true },
  { sku: "lock-change", name: "Lock change", sub: "New cylinder and three keys", cents: 14900, icon: "key", preset: false },
  { sku: "internet-setup", name: "Internet setup", sub: "Install on move-in day", cents: 9900, icon: "wifi", preset: false },
];

export const usd = (cents: number) => `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;
