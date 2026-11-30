const usdFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const intFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Deterministic USDC formatting (identical on server and client). */
export function formatUSDC(value: number): string {
  return usdFormatter.format(value);
}

export function formatInt(value: number): string {
  return intFormatter.format(value);
}

export function truncateAddress(address: string, head = 4, tail = 4): string {
  if (address.length <= head + tail + 3) return address;
  return `${address.slice(0, head)}...${address.slice(-tail)}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (n: number) => n.toString().padStart(2, "0");

/** Deterministic UTC timestamp formatting — avoids locale/timezone hydration mismatches. */
export function formatTimestamp(epochMs: number, withSeconds = false): string {
  const d = new Date(epochMs);
  const time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${withSeconds ? `:${pad(d.getUTCSeconds())}` : ""}`;
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${time} UTC`;
}

export function formatTime(epochMs: number): string {
  const d = new Date(epochMs);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
}

export function formatISO(epochMs: number): string {
  return new Date(epochMs).toISOString();
}

const BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function randomBase58(length: number): string {
  let out = "";
  const bytes = new Uint8Array(length);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < length; i += 1) out += BASE58[bytes[i] % BASE58.length];
  return out;
}

/** Deterministic base58 string from a seed — used for SSR-safe seeded demo data. */
export function seededBase58(seed: number, length: number): string {
  let a = seed >>> 0;
  let out = "";
  for (let i = 0; i < length; i += 1) {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    out += BASE58[Math.floor(r * BASE58.length)];
  }
  return out;
}

/** Mock Solana transaction signature (88 base58 chars), optionally pinned to a prefix/suffix. */
export function mockSignature(hint?: [string, string]): string {
  if (!hint) return randomBase58(88);
  const [prefix, suffix] = hint;
  return `${prefix}${randomBase58(88 - prefix.length - suffix.length)}${suffix}`;
}

export function mockAddress(): string {
  return randomBase58(44);
}

export function isLikelySolanaAddress(value: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value.trim());
}

export function uid(prefix: string): string {
  return `${prefix}_${randomBase58(10)}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
