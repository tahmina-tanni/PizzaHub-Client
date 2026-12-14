export { cn } from "cn";

import { DEFAULT_CURRENCY } from "./constants";

const currencyFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: DEFAULT_CURRENCY,
  maximumFractionDigits: 0,
});

export function formatPrice(price: number): string {
  return currencyFormatter.format(price);
}

export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  const code = currency.trim().toUpperCase() || DEFAULT_CURRENCY;
  try {
    return new Intl.NumberFormat(code === "BDT" ? "en-BD" : "en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${code}`;
  }
}

export function isEffectivePremium(
  plan: string | null | undefined,
  expiresAt: string | Date | null | undefined,
): boolean {
  if (plan !== "premium") return false;
  if (!expiresAt) return true;
  const timestamp = new Date(expiresAt).getTime();
  return Number.isFinite(timestamp) && timestamp > Date.now();
}

/** Only allow same-origin, absolute paths as post-login destinations. */
export function safeReturnTo(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function formatDateTime(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
