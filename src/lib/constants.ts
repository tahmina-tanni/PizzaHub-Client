export const USER_ROLES = ["customer", "vendor", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SELF_SERVICE_ROLES = ["customer", "vendor"] as const;
export type SelfServiceRole = (typeof SELF_SERVICE_ROLES)[number];

export const SUBSCRIPTION_PLANS = ["free", "premium"] as const;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];

export const MENU_STATUSES = ["pending", "approved", "rejected", "inactive"] as const;
export type MenuStatus = (typeof MENU_STATUSES)[number];

export const MENU_STATUS_LABELS: Record<MenuStatus, string> = {
  pending: "Pending review",
  approved: "Active",
  inactive: "Inactive",
  rejected: "Rejected",
};

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ORDER_STATUSES = ["pending", "accepted", "rejected", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const MENU_CATEGORIES = [
  { value: "classic-pizza", label: "Classic Pizzas" },
  { value: "vegetarian-pizzas", label: "Vegetarian Pizzas" },
  { value: "meat-lovers", label: "Meat Lovers" },
  { value: "gourmet-pizza", label: "Specialty / Gourmet Pizzas" },
  { value: "sides", label: "Sides & Appetizers" },
  { value: "beverages-desserts", label: "Beverages & Desserts" },
] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number]["value"];

export const MENU_SORTS = ["newest", "price_asc", "price_desc"] as const;
export type MenuSort = (typeof MENU_SORTS)[number];

export const MENU_CATEGORY_LABELS: Record<MenuCategory, string> = Object.fromEntries(
  MENU_CATEGORIES.map((category) => [category.value, category.label]),
) as Record<MenuCategory, string>;

/** Humanises any stored label, including legacy values from older data. */
export function getMenuCategoryLabel(value: string | null | undefined): string {
  if (!value) return "Uncategorised";
  const match = MENU_CATEGORIES.find((category) => category.value === value);
  if (match) return match.label;
  return value
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function isMenuCategory(value: string | null | undefined): value is MenuCategory {
  return Boolean(value) && MENU_CATEGORIES.some((category) => category.value === value);
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

/** Free vendors may have at most this many active (approved + available) items. */
export const FREE_ACTIVE_ITEM_LIMIT = 3;

export const DEFAULT_CURRENCY = "BDT";

/** Browser-facing API base. Next.js rewrites /api/* to API_ORIGIN. */
export const API_BASE = "/api";

export const SESSION_COOKIE_NAMES = [
  "__Secure-pizzahub.session_token",
  "pizzahub.session_token",
] as const;
