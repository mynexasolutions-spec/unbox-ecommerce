export default function PromoBanner() {
  return (
    <div className="mx-5 md:mx-[8%] mb-10 md:mb-14 rounded-[20px] bg-[#ffebee] px-6 md:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
      <div className="flex items-center gap-5 text-center md:text-left flex-col sm:flex-row">
        <span className="text-6xl leading-none select-none">🎁</span>
        <div>
          <h3 className="text-[13px] font-bold tracking-widest text-emerald uppercase">Limited Time Offer</h3>
          <h2 className="font-display font-semibold text-2xl md:text-[2rem] text-ink my-1">BUY 2 GET 1 FREE</h2>
          <p className="text-sm text-ink/60">Add 2 Toys to Cart &amp; Get 1 FREE</p>
        </div>
      </div>
      <a
        href="/shop"
        className="shrink-0 inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-emerald text-white font-bold text-sm tracking-wide shadow-[0_4px_15px_rgba(255,107,129,0.4)] hover:bg-emerald-deep hover:-translate-y-0.5 transition-all"
      >
        SHOP NOW
      </a>
    </div>
  );
}
