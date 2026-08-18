import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Package, MapPin, CreditCard, CheckCircle2, Truck, ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Order Details | Unbox Society",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "text-ink/60 bg-ink/5 border-cream-line",
  processing: "text-gold bg-gold/10 border-gold/20 shadow-[0_0_15px_rgba(255,94,132,0.15)]",
  shipped: "text-blue-300 bg-blue-500/10 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.12)]",
  delivered: "text-green-400 bg-green-500/10 border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.15)]",
  cancelled: "text-red-400 bg-red-500/10 border-red-500/20",
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/account/orders/${id}`);
  }

  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, order_number, subtotal, shipping_cost, total_amount, payment_method, payment_status, order_status, created_at, tracking_number, courier_name, tracking_url, order_items ( id, product_id, product_name, variant_name, quantity, line_total, is_gift_wrapped, gift_wrap_fee ), addresses ( full_name, phone, address_line_1, address_line_2, city, state, postal_code )"
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) notFound();

  const address: any = order.addresses;
  const statusStyle = STATUS_STYLES[order.order_status] || STATUS_STYLES.pending;

  // order_items.product_id has no DB foreign key to products (some legacy/mock
  // rows may not resolve), so look product images up separately rather than embedding.
  const productIds = Array.from(
    new Set((order.order_items || []).map((item: any) => item.product_id).filter(Boolean))
  );

  let productsById: Record<string, { image_url: string | null }> = {};
  if (productIds.length > 0) {
    const { data: productsData } = await supabase
      .from("products")
      .select("id, featured_image_url, product_images ( image_url )")
      .in("id", productIds);

    productsById = (productsData || []).reduce((acc: any, p: any) => {
      acc[p.id] = { image_url: p.product_images?.[0]?.image_url || p.featured_image_url || null };
      return acc;
    }, {});
  }

  return (
    <>
      <Header />
      <main className="relative min-h-screen overflow-hidden bg-cream pb-28 pt-14">
        {/* Ambient background glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[5%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[120px]" />
          <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald/5 blur-[150px]" />
          <div className="absolute bottom-[5%] left-[20%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[130px]" />
        </div>

        <div className="relative mx-auto max-w-3xl px-5 md:px-8">
          <Link
            href="/account"
            className="group mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink/40 transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" /> Back to My Account
          </Link>

          <Reveal className="mb-10 flex flex-wrap items-start justify-between gap-4 border-b border-cream-line pb-8">
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-light text-ink leading-tight break-words">
                Order <span className="font-semibold gradient-gold-text">{order.order_number}</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-ink/50">
                Placed on{" "}
                {new Date(order.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <span className={`shrink-0 rounded-full border px-4 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold uppercase tracking-widest ${statusStyle}`}>
              {order.order_status}
            </span>
          </Reveal>

          <div className="space-y-6">
            {/* Items */}
            <Reveal className="rounded-2xl border border-cream-line bg-cream-deep p-6 sm:p-8 hover:border-gold/20 transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold shadow-[0_0_15px_rgba(255,94,132,0.1)]">
                  <Package className="h-5 w-5" />
                </div>
                <h2 className="font-display text-xl sm:text-2xl text-ink">Items</h2>
              </div>
              <ul className="divide-y divide-cream-line">
                {(order.order_items || []).map((item: any) => {
                  const imageUrl = item.product_id ? productsById[item.product_id]?.image_url : null;
                  return (
                  <li key={item.id} className="flex items-center gap-3 py-4 text-base">
                    <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-cream-line bg-cream">
                      {imageUrl ? (
                        <Image src={imageUrl} alt={item.product_name} fill sizes="56px" className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-ink/20 text-[10px] font-bold">
                          IMG
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-ink font-bold">{item.product_name}</p>
                      <p className="text-ink/70 mt-1 text-sm font-semibold">
                        {item.variant_name ? `${item.variant_name} · ` : ""}Qty {item.quantity}
                      </p>
                      {item.is_gift_wrapped && (
                        <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-1 rounded-full">
                          🎁 Gift Wrapped (+₹{Number(item.gift_wrap_fee).toLocaleString("en-IN")})
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-lg font-semibold text-gold">
                      ₹{(Number(item.line_total) + (item.is_gift_wrapped ? Number(item.gift_wrap_fee) * item.quantity : 0)).toLocaleString("en-IN")}
                    </span>
                  </li>
                  );
                })}
              </ul>
              {(() => {
                const giftWrapTotal = (order.order_items || []).reduce((sum: number, item: any) =>
                  sum + (item.is_gift_wrapped ? Number(item.gift_wrap_fee) * item.quantity : 0), 0)
                // orders doesn't store cod_cost / prepaid_discount separately — back it out from the
                // known total_amount formula (subtotal + gift_wrap + shipping + cod - prepaid_discount)
                const remainder = Number(order.total_amount) - Number(order.subtotal) - Number(order.shipping_cost) - giftWrapTotal

                return (
                  <div className="mt-4 space-y-2.5 border-t border-cream-line pt-5 text-base">
                    <div className="flex justify-between text-ink/75 font-semibold">
                      <span>Subtotal</span>
                      <span className="text-ink font-bold">₹{Number(order.subtotal).toLocaleString("en-IN")}</span>
                    </div>
                    {giftWrapTotal > 0 && (
                      <div className="flex justify-between text-ink/75 font-semibold">
                        <span>🎁 Gift Wrap Fee</span>
                        <span className="text-ink font-bold">₹{giftWrapTotal.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-ink/75 font-semibold">
                      <span>Shipping</span>
                      <span className="text-ink font-bold">₹{Number(order.shipping_cost).toLocaleString("en-IN")}</span>
                    </div>
                    {remainder > 0.5 && (
                      <div className="flex justify-between text-ink/75 font-semibold">
                        <span>COD Charge</span>
                        <span className="text-ink font-bold">₹{Math.round(remainder).toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    {remainder < -0.5 && (
                      <div className="flex justify-between text-emerald font-semibold">
                        <span>Prepaid Discount</span>
                        <span className="font-bold">-₹{Math.round(Math.abs(remainder)).toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-cream-line pt-4 font-display text-xl text-ink">
                      <span className="text-gold">Total</span>
                      <span className="font-semibold text-gold">₹{Number(order.total_amount).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                )
              })()}
            </Reveal>

            {/* Shipment Tracking */}
            {order.tracking_number && (
              <Reveal delay={1} className="rounded-2xl border border-gold/20 bg-gradient-to-r from-gold/10 via-gold/5 to-transparent p-6 sm:p-8 hover:border-gold/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-6">
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold shadow-[0_0_15px_rgba(255,94,132,0.4)]">
                    <Truck className="h-5 w-5 text-cream-deep" />
                    {order.order_status !== "delivered" && (
                      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse" />
                    )}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl text-ink">Shipment Tracking</h2>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
                      {order.courier_name || "Courier"} · {order.order_status === "delivered" ? "Delivered" : "On the way"}
                    </p>
                    <p className="mt-1 font-mono text-base text-ink font-bold">{order.tracking_number}</p>
                  </div>
                  {order.tracking_url && (
                    <a
                      href={order.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gold transition-all duration-300 hover:border-gold/50 hover:bg-gold/20"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Track Shipment
                    </a>
                  )}
                </div>
              </Reveal>
            )}

            {/* Shipping Address */}
            {address && (
              <Reveal delay={2} className="rounded-2xl border border-cream-line bg-cream-deep p-6 sm:p-8 hover:border-gold/20 transition-all duration-300">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold shadow-[0_0_15px_rgba(255,94,132,0.1)]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl text-ink">Shipping Address</h2>
                </div>
                 <p className="text-lg text-ink font-bold">
                  {address.full_name} · {address.phone}
                </p>
                <p className="text-base text-ink/70 font-semibold mt-2">
                  {address.address_line_1}
                  {address.address_line_2 ? `, ${address.address_line_2}` : ""}
                </p>
                <p className="text-base text-ink/70 font-semibold">
                  {address.city}, {address.state} {address.postal_code}
                </p>
              </Reveal>
            )}

            {/* Payment */}
            <Reveal delay={3} className="rounded-2xl border border-cream-line bg-cream-deep p-6 sm:p-8 hover:border-gold/20 transition-all duration-300">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold shadow-[0_0_15px_rgba(255,94,132,0.1)]">
                  <CreditCard className="h-5 w-5" />
                </div>
                <h2 className="font-display text-xl sm:text-2xl text-ink">Payment</h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-base">
                <span className="text-ink/60 font-semibold">Method:</span>
                <span className="text-ink font-bold">
                  {order.payment_method === "COD" ? "Cash on Delivery" : order.payment_method || "—"}
                </span>
                <span className="text-ink/20">|</span>
                <span className="text-ink/60 font-semibold">Status:</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold capitalize ${
                    order.payment_status === "paid"
                      ? "text-green-400 bg-green-500/10 border-green-500/20 shadow-[0_0_12px_rgba(34,197,94,0.15)]"
                      : order.payment_status === "failed"
                      ? "text-red-400 bg-red-500/10 border-red-500/20"
                      : "text-ink/70 bg-ink/5 border-cream-line"
                  }`}
                >
                  {order.payment_status === "paid" && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {order.payment_status}
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
