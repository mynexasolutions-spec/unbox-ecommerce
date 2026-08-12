"use client";

import React from "react";
import { Sparkles, Heart, Gift, Smile, Star, ShoppingBag, Flame } from "lucide-react";

interface MarqueeFeature {
  icon: React.ElementType;
  text: string;
  badge: string;
  colorClass: string;
}

const features: MarqueeFeature[] = [
  { icon: Heart, text: "Curated with Pure Love", badge: "100% Love", colorClass: "text-[#FF5E84] bg-rose-50 border-rose-100" },
  { icon: Gift, text: "Unbox Weird & Wonderful Finds", badge: "Exciting", colorClass: "text-amber-500 bg-amber-50 border-amber-100" },
  { icon: Flame, text: "Impossible to Scroll Past", badge: "Trending", colorClass: "text-orange-500 bg-orange-50 border-orange-100" },
  { icon: Star, text: "Highly Rated Unboxing Gifts", badge: "5-Star Rated", colorClass: "text-yellow-500 bg-yellow-50 border-yellow-100" },
  { icon: Smile, text: "Spreading Instant Joy & Smiles", badge: "Cute Finds", colorClass: "text-emerald-500 bg-emerald-50 border-emerald-100" },
  { icon: ShoppingBag, text: "Perfect Aesthetic Little Things", badge: "Bestseller", colorClass: "text-teal-500 bg-teal-50 border-teal-100" },
];

export default function ScrollingMarquee({ text }: { text?: string | null }) {
  // If user has set custom admin items
  const customItems = text ? text.split("|").map(t => t.trim()).filter(Boolean) : [];

  let itemsToRender: MarqueeFeature[] = [];

  if (customItems.length > 0) {
    // Map text items to features or mock widgets dynamically
    const iconPool = [Heart, Gift, Flame, Star, Smile, ShoppingBag];
    const badgePool = ["100% Love", "Exciting", "Trending", "5-Star Rated", "Cute Finds", "Bestseller"];
    const colorPool = [
      "text-[#FF5E84] bg-rose-50 border-rose-100",
      "text-amber-500 bg-amber-50 border-amber-100",
      "text-orange-500 bg-orange-50 border-orange-100",
      "text-yellow-500 bg-yellow-50 border-yellow-100",
      "text-emerald-500 bg-emerald-50 border-emerald-100",
      "text-teal-500 bg-teal-50 border-teal-100"
    ];

    itemsToRender = customItems.map((itemText, index) => {
      const iconPool = [Heart, Gift, Flame, Star, Smile, ShoppingBag];
      const badgePool = ["100% Love", "Exciting", "Trending", "5-Star Rated", "Cute Finds", "Bestseller"];
      const colorPool = [
        "text-[#FF5E84] bg-rose-50 border-rose-100",
        "text-amber-500 bg-amber-50 border-amber-100",
        "text-orange-500 bg-orange-50 border-orange-100",
        "text-yellow-500 bg-yellow-50 border-yellow-100",
        "text-emerald-500 bg-emerald-50 border-emerald-100",
        "text-teal-500 bg-teal-50 border-teal-100"
      ];

      const poolIdx = index % iconPool.length;
      
      // Check if user has specified both badge and text using a colon (e.g., "Cute Finds: Spreading Joy")
      let displayBadge = badgePool[poolIdx];
      let displayText = itemText;

      if (itemText.includes(":")) {
        const parts = itemText.split(":");
        displayBadge = parts[0].trim();
        displayText = parts.slice(1).join(":").trim();
      }

      return {
        icon: iconPool[poolIdx],
        text: displayText,
        badge: displayBadge,
        colorClass: colorPool[poolIdx]
      };
    });
  } else {
    itemsToRender = features;
  }

  // Triple the items to make the scrolling loop seamless
  const scrollItems = [...itemsToRender, ...itemsToRender, ...itemsToRender];

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-cream-deep via-cream to-cream-deep border-y border-cream-line/60 py-6 sm:py-7 z-10">
      {/* Scrolling Track */}
      <div className="marquee-row relative w-full overflow-hidden">
        <div className="marquee-track flex gap-4 sm:gap-6 items-center py-1">
          {scrollItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="shrink-0 flex items-center gap-3.5 rounded-2xl border border-cream-line bg-white pl-4 pr-5 py-2.5 sm:py-3 shadow-[0_4px_12px_rgba(255,94,132,0.03)] transition-all duration-300 hover:border-gold/30 hover:bg-white hover:shadow-[0_8px_20px_rgba(255,94,132,0.08)] hover:-translate-y-0.5"
              >
                {/* Icon Box */}
                <div className={`p-2 rounded-xl border flex items-center justify-center ${item.colorClass}`}>
                  <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </div>
                
                {/* Text and Badge */}
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gold-light leading-none mb-1">
                    {item.badge}
                  </span>
                  <span className="text-[12.5px] sm:text-[14px] font-extrabold text-ink tracking-tight leading-tight">
                    {item.text}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
