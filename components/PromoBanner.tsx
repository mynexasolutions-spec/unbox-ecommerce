import type { Coupon } from "@/actions/admin/coupons";

function formatValue(coupon: Coupon) {
  return coupon.type === "percentage" ? `${coupon.value}% OFF` : `EXTRA ₹${coupon.value} OFF`;
}

export default function PromoBanner({ coupon = null }: { coupon?: Coupon | null }) {
  // No active coupon to promote — hide the bar entirely instead of showing a generic offer.
  if (!coupon) return null;

  return (
    <section className="px-5 md:px-[8%] mb-10 md:mb-14">
      <div className="max-w-wrap mx-auto rounded-[20px] bg-cream-deep border border-cream-line px-6 md:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
        <div className="flex items-center gap-5 text-center md:text-left flex-col sm:flex-row">
          <span className="text-6xl leading-none select-none">🎁</span>
          <div>
            <h3 className="text-[13px] font-bold tracking-widest text-emerald uppercase">Limited Time Offer</h3>
            <h2 className="font-display font-semibold text-2xl md:text-[2rem] text-ink my-1">{formatValue(coupon)}</h2>
            <p className="text-sm text-ink/60">
              Use code <span className="font-bold text-ink">{coupon.code}</span> on orders above ₹{coupon.min_purchase}.
            </p>
          </div>
        </div>
        <a
          href="/shop"
          className="shrink-0 inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-emerald text-cream font-bold text-sm tracking-wide shadow-[0_4px_15px_rgba(212,175,55,0.35)] hover:bg-emerald-deep hover:-translate-y-0.5 transition-all"
        >
          SHOP THE OFFER →
        </a>
      </div>
    </section>
  );
}
