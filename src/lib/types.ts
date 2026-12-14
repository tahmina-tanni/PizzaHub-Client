import type {
  MenuCategory,
  MenuStatus,
  OrderStatus,
  SubscriptionPlan,
  UserRole,
} from "./constants";

export interface MenuVendorSummary {
  id: string;
  name: string;
  location: string | null;
  isPremium?: boolean;
}

export interface PublicMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  location: string | null;
  imageUrl: string;
  createdAt: string;
  vendor: MenuVendorSummary;
}

export interface MenuListResult {
  items: PublicMenuItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export type TimelineState = "completed" | "current" | "upcoming";

export interface OrderTimelineStep {
  key: "placed" | "pending" | "accepted" | "rejected" | "cancelled";
  label: string;
  at: string | null;
  state: TimelineState;
}

export interface OrderItemSummary {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  category: MenuCategory;
}

export interface OrderVendorSummary {
  id: string;
  name: string;
  location: string | null;
}

export interface OrderView {
  id: string;
  status: OrderStatus;
  deliveryDate: string;
  deliveryAddress: string;
  message: string | null;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  item: OrderItemSummary | null;
  vendor: OrderVendorSummary | null;
  timeline: OrderTimelineStep[];
}

export interface OrderStats {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
}

export interface OrderListResult {
  orders: OrderView[];
  stats: OrderStats;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface MeResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    isBlocked: boolean;
    businessName: string | null;
    location: string | null;
    subscriptionPlan: string;
    subscriptionExpiresAt: string | null;
  };
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
  memberSince: string | null;
}

export interface VendorProfile {
  id: string;
  name: string;
  email: string;
  businessName: string | null;
  location: string | null;
  image: string | null;
  role: string;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
  isPremium: boolean;
  memberSince: string | null;
}

export interface VendorOverview {
  items: {
    total: number;
    active: number;
    pending: number;
    inactive: number;
    rejected: number;
  };
  orders: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
    cancelled: number;
  };
  plan: {
    subscriptionPlan: SubscriptionPlan;
    subscriptionExpiresAt: string | null;
    isPremium: boolean;
    activeLimit: number | null;
    activeItemCount: number;
  };
  ordersLast7Days: Array<{
    date: string;
    count: number;
  }>;
}

export interface VendorMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  location: string | null;
  imageUrl: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  status: MenuStatus;
  rejectionReason: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VendorMenuCounts {
  all: number;
  pending: number;
  approved: number;
  inactive: number;
  rejected: number;
}

export interface VendorMenuListResult {
  items: VendorMenuItem[];
  counts: VendorMenuCounts;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface VendorOrderCustomer {
  id: string;
  name: string;
  email: string;
}

export interface VendorOrderItem {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  category: MenuCategory;
  location: string | null;
}

export interface VendorOrderView {
  id: string;
  status: OrderStatus;
  deliveryDate: string;
  deliveryAddress: string;
  message: string | null;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  customer: VendorOrderCustomer | null;
  item: VendorOrderItem | null;
  timeline: OrderTimelineStep[];
}

export interface VendorOrderListResult {
  orders: VendorOrderView[];
  stats: OrderStats;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface AdminOverview {
  users: {
    total: number;
    customers: number;
    vendors: number;
    admins: number;
    blocked: number;
  };
  menuItems: {
    total: number;
    pending: number;
    active: number;
    inactive: number;
    rejected: number;
  };
  orders: OrderStats;
  transactions: {
    total: number;
    succeeded: number;
    pending: number;
    failed: number;
    refunded: number;
    totalRevenue: number;
  };
  ordersLast7Days: Array<{
    date: string;
    count: number;
  }>;
}

export interface AdminUserView {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isBlocked: boolean;
  businessName: string | null;
  location: string | null;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
  createdAt: string | null;
}

export interface AdminUserListResult {
  users: AdminUserView[];
  counts: {
    all: number;
    customer: number;
    vendor: number;
    admin: number;
    blocked: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface AdminMenuVendorInfo {
  id: string;
  name: string;
  email: string;
  location: string | null;
  isBlocked: boolean;
  subscriptionPlan: SubscriptionPlan;
}

export interface AdminMenuItemView extends VendorMenuItem {
  vendor: AdminMenuVendorInfo | null;
}

export interface AdminMenuListResult {
  items: AdminMenuItemView[];
  counts: VendorMenuCounts;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export type TransactionStatus = "pending" | "succeeded" | "failed" | "refunded";

export interface AdminTransactionView {
  id: string;
  type: "subscription";
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  status: TransactionStatus;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  paidAt: string | null;
  createdAt: string;
  vendor: {
    id: string;
    name: string;
    email: string;
    businessName: string | null;
  } | null;
}

export interface AdminTransactionListResult {
  transactions: AdminTransactionView[];
  counts: {
    all: number;
    pending: number;
    succeeded: number;
    failed: number;
    refunded: number;
  };
  totalRevenue: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface VendorTransactionSummary {
  id: string;
  type: "subscription";
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  status: TransactionStatus;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface PremiumPriceSummary {
  amount: number;
  currency: string;
  mode: "subscription" | "payment";
  interval: string | null;
  periodDays: number;
}

export interface VendorSubscriptionResponse {
  plan: {
    subscriptionPlan: SubscriptionPlan;
    subscriptionExpiresAt: string | null;
    isPremium: boolean;
    activeLimit: number | null;
    activeItemCount: number;
  };
  checkoutConfigured: boolean;
  hasPendingCheckout: boolean;
  premiumPrice: PremiumPriceSummary | null;
  transactions: VendorTransactionSummary[];
}

export interface CreateCheckoutSessionResult {
  checkoutUrl: string;
  sessionId: string;
  mode: "subscription" | "payment";
  amount: number;
  currency: string;
  plan: "premium";
}
