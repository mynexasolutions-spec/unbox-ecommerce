"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Package, User, Mail, Phone, ChevronRight, Truck, ExternalLink, ShoppingBag, ArrowRight } from "lucide-react";

type OrderItem = {
  product_id?: string | null;
  product_name: string;
  variant_name?: string | null;
  quantity: number;
};

type ProductImage = { image_url: string | null };

type Order = {
  id: string;
  order_number: string;
  total_amount: number;
  order_status: string;
  payment_status: string;
  payment_method?: string | null;
  created_at: string;
  tracking_number?: string | null;
  courier_name?: string | null;
  tracking_url?: string | null;
  order_items: OrderItem[];
};

type Profile = {
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
} | null;

const STATUS_STYLES: Record<string, string> = {
  pending: "text-ink/60 bg-ink/5 border-cream-line",
  processing: "text-gold bg-gold/10 border-gold/20 shadow-[0_0_12px_rgba(212,175,55,0.15)]",
  shipped: "text-blue-300 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.12)]",
  delivered: "text-green-400 bg-green-500/10 border-green-500/20 shadow-[0_0_12px_rgba(34,197,94,0.15)]",
  cancelled: "text-red-400 bg-red-500/10 border-red-500/20",
};

const TABS = [
  { key: "orders", label: "Orders", icon: Package },
  { key: "profile", label: "My Profile", icon: User },
] as const;

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

export default function AccountTabs({
  profile,
  orders,
  productsById = {},
}: {
  profile: Profile;
  orders: Order[];
  productsById?: Record<string, ProductImage>;
}) {
  const [activeTab, setActiveTab] = useState<"orders" | "profile">("orders");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredOrders =
    statusFilter === "all" ? orders : (orders || []).filter((o) => o.order_status === statusFilter);

  return (
    <div>
      {/* Tab Switcher */}
      <div className="flex gap-2 rounded-2xl border border-cream-line bg-cream-deep/60 p-1.5 w-full sm:w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-semibold tracking-wide transition-all duration-300 ${
                isActive
                  ? "bg-gold text-white shadow-sm"
                  : "text-ink/80 hover:text-gold hover:bg-white"
              }`}
            >
              <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="mt-8">
          <h2 className="font-display text-xl sm:text-2xl text-ink mb-6">Order History</h2>

          {orders && orders.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {STATUS_FILTERS.map((f) => {
                const isActive = statusFilter === f.key;
                const count = f.key === "all" ? orders.length : orders.filter((o) => o.order_status === f.key).length;
                return (
                  <button
                    key={f.key}
                    onClick={() => setStatusFilter(f.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                      isActive
                        ? "border-gold/60 bg-gold/10 text-gold shadow-[0_0_15px_rgba(255,94,132,0.1)]"
                        : "border-cream-line/90 bg-white/80 text-ink/75 hover:border-gold hover:text-gold shadow-[0_2px_8px_rgba(0,0,0,0.01)]"
                    }`}
                  >
                    {f.label}
                    <span className={isActive ? "text-gold/80 text-xs font-bold" : "text-ink/50 text-xs font-medium"}>({count})</span>
                  </button>
                );
              })}
            </div>
          )}

          {!orders || orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gold/20 bg-gradient-to-b from-cream to-cream-deep py-14 px-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold/8 border border-gold/15">
                <ShoppingBag className="h-7 w-7 text-gold/60" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-1">No orders yet</h3>
              <p className="text-sm text-ink/55 mb-6 font-semibold">Looks like you haven't ordered anything yet — let's change that! 🎁</p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-gold text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-gold-light transition-all duration-300 shadow-[0_4px_12px_rgba(255,94,132,0.25)] hover:-translate-y-0.5"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-cream-line py-16 text-center">
              <p className="text-base text-ink/40">No {statusFilter} orders found.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredOrders.map((order) => (
                <li
                  key={order.id}
                  className="rounded-2xl border border-cream-line bg-cream-deep p-5 sm:p-6 hover:border-gold/30 hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg sm:text-xl text-ink break-words">{order.order_number}</p>
                      <p className="text-sm text-ink/50 mt-0.5 font-semibold">
                        {new Date(order.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {order.payment_method ? ` · ${order.payment_method}` : ""}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-semibold text-gold mb-1.5">
                        ₹{Number(order.total_amount).toLocaleString("en-IN")}
                      </p>
                      <span
                        className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                          STATUS_STYLES[order.order_status] || "text-ink/60 bg-ink/5 border-cream-line"
                        }`}
                      >
                        {order.order_status}
                      </span>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-3 border-t border-cream-line pt-4">
                    {(order.order_items || []).map((item, i) => {
                      const imageUrl = item.product_id ? productsById[item.product_id]?.image_url : null;
                      return (
                        <li key={i} className="flex items-center gap-3">
                          <div className="relative w-11 h-11 shrink-0 rounded-lg overflow-hidden border border-cream-line bg-cream">
                            {imageUrl ? (
                              <Image src={imageUrl} alt={item.product_name} fill sizes="44px" className="object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-ink/20 text-[9px] font-bold">
                                IMG
                              </div>
                            )}
                          </div>
                          <span className="min-w-0 truncate text-base text-ink/85 font-semibold">
                            {item.product_name} {item.variant_name ? `(${item.variant_name})` : ""} × {item.quantity}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {order.tracking_number && (
                    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-gold/20 bg-gradient-to-r from-gold/10 via-gold/5 to-transparent px-4 py-3">
                      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold shadow-[0_0_15px_rgba(255,94,132,0.4)]">
                        <Truck className="h-4 w-4 text-cream-deep" />
                        {order.order_status !== "delivered" && (
                          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold/80">
                          {order.courier_name || "Courier"} · {order.order_status === "delivered" ? "Delivered" : "On the way"}
                        </p>
                        <p className="truncate font-mono text-sm text-ink">{order.tracking_number}</p>
                      </div>
                      {order.tracking_url && (
                        <a
                          href={order.tracking_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-gold transition-all duration-300 hover:border-gold/50 hover:bg-gold/20"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Track
                        </a>
                      )}
                    </div>
                  )}

                  <div className="mt-4 flex justify-end border-t border-cream-line pt-4">
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="group/link inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-gold hover:text-gold-light transition-colors"
                    >
                      View Details
                      <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* My Profile Tab */}
      {activeTab === "profile" && (
        <div className="mt-8">
          <h2 className="font-display text-xl sm:text-2xl text-ink mb-6">My Profile</h2>
          <div className="rounded-2xl border border-cream-line bg-cream-deep p-6 sm:p-10 space-y-6">
            <div className="flex items-center gap-4 sm:gap-5 pb-6 border-b border-cream-line">
              <div className="flex h-14 w-14 sm:h-[72px] sm:w-[72px] shrink-0 items-center justify-center rounded-full border border-gold/20 bg-gold/5 text-gold shadow-[0_0_20px_rgba(255,94,132,0.1)]">
                <User className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xl sm:text-3xl text-ink font-medium break-words">
                  {profile?.full_name || "Unbox Society Customer"}
                </p>
                <p className="text-sm uppercase tracking-widest text-gold/70 mt-1.5">Customer Account</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-base">
              <Mail className="h-5 w-5 text-gold/60 shrink-0" />
              <span className="text-ink/40">Email</span>
              <span className="text-ink font-medium break-all">{profile?.email || "—"}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-base">
              <Phone className="h-5 w-5 text-gold/60 shrink-0" />
              <span className="text-ink/40">Phone</span>
              <span className="text-ink font-medium break-all">{profile?.phone || "Not provided"}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
