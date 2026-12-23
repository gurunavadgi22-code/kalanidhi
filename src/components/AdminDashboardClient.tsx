"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  IndianRupee,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";

type AdminTab =
  | "verifications"
  | "payments"
  | "cancellations"
  | "deliveries"
  | "orders"
  | "users"
  | "artisans"
  | "products"
  | "enquiries"
  | "activity";

interface AdminDashboardData {
  storeStatus: "connected" | "local-fallback";
  stats: {
    totalArtisans: number;
    totalBuyers: number;
    totalProducts: number;
    totalOrders: number;
    ordersByStatus: {
      placed: number;
      confirmed: number;
      shipped: number;
      out_for_delivery: number;
      delivered: number;
      cancelled?: number;
    };
    totalRevenue: number;
    totalCommissionEarned?: number;
    pendingVerifications?: number;
    codCount?: number;
    upiCount?: number;
    pendingUpiCount?: number;
    totalEnquiries: number;
    singleEnquiries: number;
    bulkEnquiries: number;
    totalActivity: number;
    newRegistrationsToday: number;
  };
  users: Array<{
    id: string;
    phone: string;
    full_name: string;
    role: string;
    created_at: string;
  }>;
  orders: Array<{
    id: string;
    order_number: string;
    product_title_en: string;
    product_title_kn: string;
    category: string;
    unit_price: number;
    artisan_name: string;
    artisan_place: string;
    customer_name: string;
    customer_phone: string;
    quantity: number;
    total_amount: number;
    status: string;
    payment_method?: string;
    payment_status?: string;
    upi_utr?: string | null;
    paid_at?: string | null;
    cancellation_reason?: string | null;
    cancelled_by?: string | null;
    cancelled_at?: string | null;
    admin_commission_amount?: number;
    delivery_partner?: string | null;
    tracking_number?: string | null;
    delivery_status?: string;
    delivery_otp_verified?: boolean;
    created_at: string;
  }>;
  artisans: Array<{
    id: string;
    name: string;
    phone: string;
    place: string;
    craft: string;
    verification_status?: "pending" | "approved" | "rejected";
    verification_note?: string | null;
    id_proof_url?: string | null;
    created_at?: string;
  }>;
  products: Array<{
    id: string;
    title_en: string;
    artisan_name: string;
    price_min: number;
    price_max: number;
    artisan_final_price: number | null;
    bulk_friendly: boolean;
    status: string;
    created_at?: string;
  }>;
  enquiries: Array<{
    id: string;
    kind: "single" | "bulk";
    phone: string;
    product_title: string;
    quantity: number | null;
    status: string;
    created_at: string;
  }>;
  activity: Array<{
    id: string;
    phone: string;
    role: string;
    event_type: string;
    meta: Record<string, unknown> | null;
    created_at: string;
  }>;
  error?: string;
}

const PAGE_SIZE = 20;

const ORDER_FILTER_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "placed", label: "Placed" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
];

function formatTimestamp(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

function formatMetaCompact(meta: Record<string, unknown> | null): string {
  if (!meta) return "—";
  const entries = Object.entries(meta);
  if (entries.length === 0) return "—";
  return entries.map(([k, v]) => `${k}: ${String(v)}`).join(", ");
}

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, " ");
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "published":
    case "confirmed":
    case "delivered":
      return "bg-[#2C5E3B]/15 text-[#2C5E3B]";
    case "quoted":
    case "shipped":
    case "out_for_delivery":
    case "product_published":
      return "bg-[#1F3A5F]/15 text-[#1F3A5F]";
    case "declined":
      return "bg-red-100 text-red-700";
    case "register":
    case "artisan":
      return "bg-[#B85A3A]/15 text-[#974327]";
    case "customer":
      return "bg-[#1F3A5F]/15 text-[#1F3A5F]";
    default:
      return "bg-[#C98A1A]/20 text-[#7A5109]";
  }
}

export function AdminDashboardClient({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(initialAuthenticated);
  const [loadError, setLoadError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setData(null);
        return;
      }
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setLoadError(body.error || "Failed to load dashboard data.");
        return;
      }
      const json = (await res.json()) as AdminDashboardData;
      setData(json);
    } catch {
      setLoadError("Network error while loading dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetchDashboard();
    }
  }, [authenticated, fetchDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!passcode.trim()) {
      setAuthError("Please enter the admin passcode.");
      return;
    }

    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setAuthError(body.error || "Invalid admin passcode.");
        return;
      }

      setPasscode("");
      setAuthenticated(true);
    } catch {
      setAuthError("Unable to reach login server. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setAuthenticated(false);
    setData(null);
    setPasscode("");
    setAuthError("");
  };

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [verifyNotes, setVerifyNotes] = useState<Record<string, string>>({});
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState("");

  const handleArtisanVerify = async (artisanId: string, status: "approved" | "rejected") => {
    setActionBusyId(artisanId);
    setAdminNotice("");
    try {
      const res = await fetch(`/api/admin/verifications/${artisanId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verification_status: status,
          verification_note: verifyNotes[artisanId] || "",
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setAdminNotice(d.error || "Could not update verification.");
        return;
      }
      setAdminNotice(`Artisan marked as ${status}.`);
      await fetchDashboard();
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAdminPayment = async (orderId: string, nextStatus: "paid" | "failed") => {
    setActionBusyId(orderId);
    setAdminNotice("");
    try {
      const res = await fetch(`/api/orders/${orderId}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_status: nextStatus }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setAdminNotice(d.error || "Could not update payment status.");
        return;
      }
      setAdminNotice(`Order payment marked ${nextStatus}.`);
      await fetchDashboard();
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAdminDelivery = async (orderId: string, nextStage: string) => {
    setActionBusyId(orderId);
    setAdminNotice("");
    try {
      const res = await fetch(`/api/orders/${orderId}/delivery`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_status: nextStage }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setAdminNotice(d.error || "Could not update delivery stage.");
        return;
      }
      setAdminNotice(`Delivery updated to ${nextStage.replace(/_/g, " ")}.`);
      await fetchDashboard();
    } finally {
      setActionBusyId(null);
    }
  };

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md py-8">
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F3A5F] text-white">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#2B1D14]">
                Kalaasetu Admin
              </h1>
              <p className="text-sm text-[#685547]">Enter admin passcode to continue.</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="mb-1.5 block text-sm font-semibold text-[#2B1D14]"
              >
                Admin Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="min-h-12 w-full rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] px-4 text-base text-[#2B1D14]"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="min-h-12 w-full rounded-full bg-[#1F3A5F] px-6 text-base font-bold text-white shadow transition hover:opacity-95 disabled:opacity-60"
            >
              {loggingIn ? "Verifying..." : "Unlock Admin Dashboard"}
            </button>
          </form>

          <p className="mt-4 text-xs text-[#685547]">
            Read-only portal. OTPs, passwords, and tokens are never stored or displayed.
          </p>
        </div>
      </section>
    );
  }

  const filteredOrders =
    orderStatusFilter === "all"
      ? data?.orders || []
      : (data?.orders || []).filter((o) => o.status === orderStatusFilter);

  const cancelledOrders = (data?.orders || []).filter((o) => o.status === "cancelled");
  const pendingArtisans = (data?.artisans || []).filter(
    (a) => (a.verification_status || "pending") === "pending"
  );

  const totalRows =
    activeTab === "verifications"
      ? data?.artisans.length || 0
      : activeTab === "payments"
        ? data?.orders?.length || 0
        : activeTab === "cancellations"
          ? cancelledOrders.length
          : activeTab === "deliveries"
            ? data?.orders?.length || 0
            : activeTab === "orders"
              ? filteredOrders.length
              : activeTab === "users"
                ? data?.users?.length || 0
                : activeTab === "artisans"
                  ? data?.artisans.length || 0
                  : activeTab === "products"
                    ? data?.products.length || 0
                    : activeTab === "enquiries"
                      ? data?.enquiries.length || 0
                      : data?.activity.length || 0;

  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;

  const tabs: Array<{ id: AdminTab; label: string; count: number }> = [
    { id: "verifications", label: "Verifications", count: pendingArtisans.length },
    { id: "payments", label: "Payments", count: data?.orders?.length || 0 },
    { id: "cancellations", label: "Cancellations (15%)", count: cancelledOrders.length },
    { id: "deliveries", label: "Deliveries", count: data?.orders?.length || 0 },
    { id: "orders", label: "Buyer–Artisan Orders", count: data?.orders?.length || 0 },
    { id: "users", label: "Registered Users", count: data?.users?.length || 0 },
    { id: "artisans", label: "Artisans", count: data?.artisans.length || 0 },
    { id: "products", label: "Products", count: data?.products.length || 0 },
    { id: "enquiries", label: "Enquiries", count: data?.enquiries.length || 0 },
    { id: "activity", label: "Activity Log", count: data?.activity.length || 0 },
  ];

  const obs = data?.stats.ordersByStatus;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-[#2B1D14]">
            Kalaasetu Admin
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                data?.storeStatus === "connected"
                  ? "bg-[#2C5E3B]/15 text-[#2C5E3B]"
                  : "bg-[#C98A1A]/20 text-[#7A5109]"
              }`}
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              {data?.storeStatus === "connected"
                ? "Supabase: connected"
                : "Supabase: local fallback"}
            </span>
            <span className="text-xs font-medium text-[#685547]">
              Read-only · 20 rows/page · Newest first
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            disabled={loading}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-4 text-sm font-semibold text-[#2B1D14] transition hover:bg-[#EFE5D8] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#B85A3A] px-4 text-sm font-bold text-white transition hover:bg-[#974327]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </header>

      {(loadError || data?.error || adminNotice) && (
        <div
          role="alert"
          className={`rounded-2xl border p-4 text-sm font-semibold ${
            adminNotice && !loadError && !data?.error
              ? "border-[#2C5E3B]/30 bg-[#EEF6F0] text-[#1B3B28]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {loadError || (data?.error ? `Database warning: ${data.error}` : adminNotice)}
        </div>
      )}

      {previewProofUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewProofUrl(null)}
        >
          <div className="max-h-[90vh] max-w-2xl overflow-auto rounded-3xl bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#2B1D14]">Private Artisan ID Proof (Admin Only)</p>
              <div className="flex items-center gap-2">
                {previewProofUrl.startsWith("https://") && (
                  <a
                    href={previewProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#1F3A5F] px-3 py-1 text-xs font-bold text-[#1F3A5F]"
                  >
                    Open in new tab
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewProofUrl(null)}
                  className="rounded-full bg-[#B85A3A] px-3.5 py-1 text-xs font-bold text-white"
                >
                  Close
                </button>
              </div>
            </div>
            <img src={previewProofUrl} alt="Artisan ID Proof" className="max-h-[70vh] w-auto rounded-xl border border-[#E5DACA]" />
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Summary statistics">
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Total Artisans</span>
            <Users className="h-4 w-4 text-[#B85A3A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.totalArtisans ?? 0}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Total Buyers</span>
            <UserCheck className="h-4 w-4 text-[#1F3A5F]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.totalBuyers ?? 0}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Total Products</span>
            <Package className="h-4 w-4 text-[#1F3A5F]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.totalProducts ?? 0}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Total Orders</span>
            <ShoppingCart className="h-4 w-4 text-[#B85A3A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.totalOrders ?? 0}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Total Revenue</span>
            <IndianRupee className="h-4 w-4 text-[#2C5E3B]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2C5E3B]">
            {loading && !data
              ? "…"
              : `₹${(data?.stats.totalRevenue ?? 0).toLocaleString("en-IN")}`}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#685547]">Confirmed+ orders</p>
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Total Enquiries</span>
            <ShoppingBag className="h-4 w-4 text-[#2C5E3B]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.totalEnquiries ?? 0}
          </p>
          {data && (
            <p className="mt-0.5 text-[11px] font-medium text-[#685547]">
              {data.stats.singleEnquiries} single · {data.stats.bulkEnquiries} bulk
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">Activity Events</span>
            <Activity className="h-4 w-4 text-[#C98A1A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.totalActivity ?? 0}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#685547]">
            <span className="text-xs font-semibold">New Registers Today</span>
            <UserPlus className="h-4 w-4 text-[#B85A3A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
            {loading && !data ? "…" : data?.stats.newRegistrationsToday ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#685547]">IST calendar day</p>
        </div>

        <div className="rounded-3xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-4 shadow-sm">
          <div className="flex items-center justify-between text-[#2C5E3B]">
            <span className="text-xs font-bold">Commission Earned</span>
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1B3B28]">
            {loading && !data
              ? "…"
              : `₹${(data?.stats.totalCommissionEarned ?? 0).toLocaleString("en-IN")}`}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#4F6B57]">15% on cancelled orders</p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-xs font-bold">Pending Verifications</span>
            <UserCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-900">
            {loading && !data ? "…" : data?.stats.pendingVerifications ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-amber-800">Awaiting admin review</p>
        </div>

        <div className="rounded-3xl border border-[#1F3A5F]/25 bg-[#EFF4FA] p-4 shadow-sm sm:col-span-2">
          <div className="flex items-center justify-between text-[#1F3A5F]">
            <span className="text-xs font-bold">COD vs UPI QR Payments</span>
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-[#1F3A5F]">
            {loading && !data
              ? "…"
              : `${data?.stats.codCount ?? 0} COD · ${data?.stats.upiCount ?? 0} UPI QR`}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#4B6487]">
            Pending UPI verification: {data?.stats.pendingUpiCount ?? 0}
          </p>
        </div>
      </section>

      {/* Orders by status breakdown */}
      {obs && (
        <section className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#685547]">
            Orders by Status
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Placed", count: obs.placed, status: "placed" },
              { label: "Confirmed", count: obs.confirmed, status: "confirmed" },
              { label: "Shipped", count: obs.shipped, status: "shipped" },
              { label: "Out for Delivery", count: obs.out_for_delivery, status: "out_for_delivery" },
              { label: "Delivered", count: obs.delivered, status: "delivered" },
            ].map((item) => (
              <span
                key={item.status}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${statusBadgeClass(item.status)}`}
              >
                <span>{item.label}</span>
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-[#2B1D14]">
                  {item.count}
                </span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin data tables">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
                activeTab === tab.id
                  ? "bg-[#1F3A5F] text-white"
                  : "border border-[#E5DACA] bg-white text-[#2B1D14] hover:bg-[#EFE5D8]"
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{tab.count}</span>
            </button>
          ))}
        </div>

        {activeTab === "orders" && (
          <div className="flex items-center gap-2">
            <label htmlFor="admin-order-filter" className="text-xs font-bold text-[#685547]">
              Status:
            </label>
            <select
              id="admin-order-filter"
              value={orderStatusFilter}
              onChange={(e) => {
                setOrderStatusFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-11 rounded-full border border-[#E5DACA] bg-white px-4 text-sm font-bold text-[#2B1D14]"
            >
              {ORDER_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Read-only responsive table */}
      <section className="overflow-hidden rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <div className="overflow-x-auto">
          {loading && !data ? (
            <div className="p-8 text-center text-sm text-[#685547]">Loading admin data…</div>
          ) : activeTab === "orders" ? (
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase tracking-wide text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Artisan</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Total (₹)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {filteredOrders.slice(start, end).map((row) => (
                  <tr key={row.id} className="even:bg-[#FAF6F0]/50 hover:bg-[#F3ECE1]/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#1F3A5F]">
                      {row.order_number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#2B1D14]">{row.product_title_en}</p>
                      <p className="text-xs text-[#685547]">{row.category}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#2B1D14]">{row.artisan_name}</p>
                      <p className="text-xs text-[#685547]">{row.artisan_place}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#2B1D14]">{row.customer_name}</p>
                      <p className="font-mono text-xs text-[#685547]">{row.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#2B1D14]">{row.quantity}</td>
                    <td className="px-4 py-3 font-bold text-[#1F3A5F]">
                      ₹{Number(row.total_amount).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusBadgeClass(row.status)}`}
                      >
                        {formatStatusLabel(row.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#685547]">
                      {formatTimestamp(row.created_at)}
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[#685547]">
                      No orders found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : activeTab === "users" ? (
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase tracking-wide text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.users || []).slice(start, end).map((row) => (
                  <tr key={row.id} className="even:bg-[#FAF6F0]/50 hover:bg-[#F3ECE1]/70">
                    <td className="px-4 py-3 font-semibold text-[#2B1D14]">{row.full_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#2B1D14]">{row.phone}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusBadgeClass(row.role)}`}
                      >
                        {row.role === "customer" ? "Buyer" : "Artisan"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#685547]">
                      {formatTimestamp(row.created_at)}
                    </td>
                  </tr>
                ))}
                {(data?.users?.length || 0) === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[#685547]">
                      No registered users yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : activeTab === "artisans" ? (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase tracking-wide text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Place</th>
                  <th className="px-4 py-3">Craft</th>
                  <th className="px-4 py-3">ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.artisans || []).slice(start, end).map((row) => (
                  <tr key={row.id} className="even:bg-[#FAF6F0]/50 hover:bg-[#F3ECE1]/70">
                    <td className="px-4 py-3 font-semibold text-[#2B1D14]">{row.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#2B1D14]">{row.phone}</td>
                    <td className="px-4 py-3 text-[#685547]">{row.place}</td>
                    <td className="px-4 py-3 text-[#2B1D14]">{row.craft}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#685547]">{row.id}</td>
                  </tr>
                ))}
                {(data?.artisans.length || 0) === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">
                      No artisans found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : activeTab === "products" ? (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase tracking-wide text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Title (EN)</th>
                  <th className="px-4 py-3">Artisan</th>
                  <th className="px-4 py-3">Final / Range</th>
                  <th className="px-4 py-3">Bulk</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.products || []).slice(start, end).map((row) => (
                  <tr key={row.id} className="even:bg-[#FAF6F0]/50 hover:bg-[#F3ECE1]/70">
                    <td className="px-4 py-3 font-semibold text-[#2B1D14]">{row.title_en}</td>
                    <td className="px-4 py-3 text-[#685547]">{row.artisan_name}</td>
                    <td className="px-4 py-3 font-semibold text-[#1F3A5F]">
                      {row.artisan_final_price ? (
                        <span>
                          ₹{row.artisan_final_price.toLocaleString("en-IN")}{" "}
                          <span className="text-xs font-normal text-[#685547]">
                            (₹{row.price_min}–₹{row.price_max})
                          </span>
                        </span>
                      ) : (
                        `₹${row.price_min.toLocaleString("en-IN")} – ₹${row.price_max.toLocaleString("en-IN")}`
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold">
                      {row.bulk_friendly ? (
                        <span className="rounded-full bg-[#2C5E3B]/15 px-2.5 py-0.5 text-[#2C5E3B]">
                          Bulk-friendly
                        </span>
                      ) : (
                        <span className="text-[#685547]">Standard</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {(data?.products.length || 0) === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : activeTab === "enquiries" ? (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase tracking-wide text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.enquiries || []).slice(start, end).map((row) => (
                  <tr key={`${row.kind}-${row.id}`} className="even:bg-[#FAF6F0]/50 hover:bg-[#F3ECE1]/70">
                    <td className="px-4 py-3 font-mono text-xs text-[#2B1D14]">{row.phone}</td>
                    <td className="px-4 py-3 font-semibold text-[#2B1D14]">{row.product_title}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#685547]">
                      {row.kind === "bulk" ? `Bulk (${row.quantity ?? "—"})` : "Single"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#685547]">
                      {formatTimestamp(row.created_at)}
                    </td>
                  </tr>
                ))}
                {(data?.enquiries.length || 0) === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">
                      No enquiries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : activeTab === "verifications" ? (
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Artisan</th>
                  <th className="px-4 py-3">Phone & Place</th>
                  <th className="px-4 py-3">ID Proof</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Note & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.artisans || []).slice(start, end).map((art) => (
                  <tr key={art.id} className="even:bg-[#FAF6F0]/50">
                    <td className="px-4 py-3 font-bold text-[#2B1D14]">
                      {art.name}
                      <p className="text-xs font-normal text-[#685547]">{art.craft}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#685547]">
                      {art.phone} · {art.place}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {art.id_proof_url ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={art.id_proof_url}
                            alt={`${art.name} ID proof`}
                            className="h-9 w-12 rounded border border-[#E5DACA] object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setPreviewProofUrl(art.id_proof_url || null)}
                            className="rounded-full border border-[#1F3A5F] px-3 py-1 text-xs font-bold text-[#1F3A5F]"
                          >
                            View Proof
                          </button>
                        </div>
                      ) : (
                        <span className="text-[#9A897B]">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          art.verification_status === "approved"
                            ? "bg-[#2C5E3B]/15 text-[#2C5E3B]"
                            : art.verification_status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {art.verification_status || "pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="text"
                          placeholder="Optional note"
                          value={verifyNotes[art.id] ?? art.verification_note ?? ""}
                          onChange={(e) => setVerifyNotes((p) => ({ ...p, [art.id]: e.target.value }))}
                          className="min-h-9 rounded-lg border border-[#E5DACA] bg-white px-2 text-xs"
                        />
                        <button
                          type="button"
                          disabled={actionBusyId === art.id}
                          onClick={() => void handleArtisanVerify(art.id, "approved")}
                          className="min-h-9 rounded-full bg-[#2C5E3B] px-3 text-xs font-bold text-white disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === art.id}
                          onClick={() => void handleArtisanVerify(art.id, "rejected")}
                          className="min-h-9 rounded-full border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTab === "payments" ? (
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Method & UTR</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.orders || []).slice(start, end).map((ord) => (
                  <tr key={ord.id} className="even:bg-[#FAF6F0]/50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#1F3A5F]">{ord.order_number}</td>
                    <td className="px-4 py-3 text-xs text-[#2B1D14]">{ord.customer_name} · {ord.customer_phone}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-bold uppercase">{ord.payment_method || "cod"}</span>
                      {ord.upi_utr && <p className="font-mono text-[11px] text-[#685547]">UTR: {ord.upi_utr}</p>}
                    </td>
                    <td className="px-4 py-3 font-bold">₹{Number(ord.total_amount).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#FAF6F0] px-2.5 py-0.5 text-xs font-bold capitalize text-[#2B1D14] border border-[#E5DACA]">
                          {(ord.payment_status || "pending").replace(/_/g, " ")}
                        </span>
                        {(ord.payment_status || "").toLowerCase() !== "paid" && (
                          <>
                            <button
                              type="button"
                              disabled={actionBusyId === ord.id}
                              onClick={() => void handleAdminPayment(ord.id, "paid")}
                              className="min-h-8 rounded-full bg-[#2C5E3B] px-3 text-xs font-bold text-white"
                            >
                              Mark Paid
                            </button>
                            <button
                              type="button"
                              disabled={actionBusyId === ord.id}
                              onClick={() => void handleAdminPayment(ord.id, "failed")}
                              className="min-h-8 rounded-full border border-red-200 bg-red-50 px-2.5 text-xs font-bold text-red-700"
                            >
                              Mark Failed
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTab === "cancellations" ? (
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Order Total</th>
                  <th className="px-4 py-3">15% Commission</th>
                  <th className="px-4 py-3">Cancelled By & Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {cancelledOrders.slice(start, end).map((ord) => (
                  <tr key={ord.id} className="even:bg-[#FAF6F0]/50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#1F3A5F]">{ord.order_number}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#2B1D14]">{ord.product_title_en}</td>
                    <td className="px-4 py-3 font-bold">₹{Number(ord.total_amount).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 font-extrabold text-[#2C5E3B]">
                      ₹{Number(ord.admin_commission_amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#685547]">
                      <strong className="capitalize">{ord.cancelled_by || "user"}</strong> · {ord.cancellation_reason || "—"}
                    </td>
                  </tr>
                ))}
                {cancelledOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">
                      No cancelled orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : activeTab === "deliveries" ? (
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Partner & Tracking</th>
                  <th className="px-4 py-3">OTP Verified</th>
                  <th className="px-4 py-3">Delivery Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.orders || []).slice(start, end).map((ord) => (
                  <tr key={ord.id} className="even:bg-[#FAF6F0]/50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#1F3A5F]">{ord.order_number}</td>
                    <td className="px-4 py-3 text-xs text-[#2B1D14]">
                      {ord.delivery_partner || "—"} · <span className="font-mono">{ord.tracking_number || "No tracking #"}</span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {ord.delivery_otp_verified ? (
                        <span className="rounded-full bg-[#2C5E3B]/15 px-2.5 py-0.5 font-bold text-[#2C5E3B]">Verified ✓</span>
                      ) : (
                        <span className="text-[#9A897B]">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label="Update delivery stage"
                        value={ord.delivery_status || "packed"}
                        disabled={actionBusyId === ord.id}
                        onChange={(e) => void handleAdminDelivery(ord.id, e.target.value)}
                        className="min-h-9 rounded-full border border-[#1F3A5F] bg-white px-3 text-xs font-bold text-[#1F3A5F]"
                      >
                        <option value="packed">Packed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="in_transit">In Transit</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase tracking-wide text-[#685547]">
                <tr>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Event Type</th>
                  <th className="px-4 py-3">Meta</th>
                  <th className="px-4 py-3">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {(data?.activity || []).slice(start, end).map((row) => (
                  <tr key={row.id} className="even:bg-[#FAF6F0]/50 hover:bg-[#F3ECE1]/70">
                    <td className="px-4 py-3 font-mono text-xs text-[#2B1D14]">
                      {row.phone || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold capitalize text-[#685547]">
                      {row.role}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(row.event_type)}`}
                      >
                        {row.event_type}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 font-mono text-xs text-[#685547]">
                      {formatMetaCompact(row.meta)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#685547]">
                      {formatTimestamp(row.created_at)}
                    </td>
                  </tr>
                ))}
                {(data?.activity.length || 0) === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">
                      No activity logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DACA] bg-[#FAF6F0] px-4 py-3 text-sm font-semibold text-[#685547]">
          <span>
            {totalRows === 0
              ? "0 rows"
              : `Showing ${start + 1}–${Math.min(end, totalRows)} of ${totalRows}`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#E5DACA] bg-white px-4 text-sm text-[#2B1D14] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Prev
            </button>
            <span className="px-1 text-[#2B1D14]">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#E5DACA] bg-white px-4 text-sm text-[#2B1D14] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
