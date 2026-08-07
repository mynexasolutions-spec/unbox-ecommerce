import { Sparkles } from "lucide-react";
import type { Coupon } from "@/actions/admin/coupons";

const cardStyles = [
  { bg: "bg-[#e8f5e9]", border: "border-[#81c784]", val: "text-[#2e7d32]" },
  { bg: "bg-[#ffebee]", border: "border-[#ef9a9a]", val: "text-[#c62828]" },
  { bg: "bg-[#fffde7]", border: "border-[#fff59d]", val: "text-[#f57f17]" },
];

function formatValue(coupon: Coupon) {
  return coupon.type === "percentage" ? `${coupon.value}% OFF` : `EXTRA ₹${coupon.value} OFF`;
}

export default function CouponsBanner({ coupons = [] }: { coupons?: Coupon[] }) {
  const activeCoupons = coupons.filter((c) => c.is_active).slice(0, 3);
  if (activeCoupons.length === 0) return null;

  return (
    <section className="py-8 px-5 md:px-[8%] text-center bg-[#fffdf9] mb-8 md:mb-12">
      <div className="max-w-wrap mx-auto">
        <h3 className="font-display font-semibold text-lg md:text-xl text-ink tracking-wide mb-5">
          PREPAID ORDERS GET EXTRA DISCOUNT
        </h3>
        <div className="flex flex-wrap justify-center gap-4">
          {activeCoupons.map((coupon, i) => {
            const style = cardStyles[i % cardStyles.length];
            return (
              <div
                key={coupon.id}
                className={`flex items-center gap-4 min-w-[260px] rounded-xl border-2 border-dashed px-6 py-3.5 ${style.bg} ${style.border}`}
              >
                <div>
                  <div className={`font-extrabold text-lg ${style.val}`}>{formatValue(coupon)}</div>
                  <div className="text-xs text-ink/60">ON ORDERS ABOVE ₹{coupon.min_purchase}</div>
                </div>
                <div className="bg-black/[0.06] px-2 py-1 rounded text-[11px] font-bold tracking-wider">
                  {coupon.code}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-ink/60 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-gold" /> Discount auto-applied on prepaid orders at checkout
        </p>
      </div>
    </section>
  );
}
