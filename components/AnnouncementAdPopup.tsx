"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

const SESSION_KEY = "gulshan-ad-popup-dismissed";

export default function AnnouncementAdPopup({
  enabled,
  imageUrlDesktop,
  imageUrlMobile,
  linkUrl,
}: {
  enabled: boolean;
  imageUrlDesktop: string | null;
  imageUrlMobile: string | null;
  linkUrl: string | null;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled || !imageUrlDesktop) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      // sessionStorage unavailable, fall through and show once
    }
    const timer = setTimeout(() => setVisible(true), 600);
    return () => clearTimeout(timer);
  }, [enabled, imageUrlDesktop]);

  const close = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
  };

  if (!visible || !imageUrlDesktop) return null;

  const image = (
    <img
      src={imageUrlDesktop}
      alt="Special offer"
      className="hidden md:block max-h-[85vh] w-auto max-w-[90vw] rounded-2xl object-contain"
    />
  );

  const mobileImage = (
    <img
      src={imageUrlMobile || imageUrlDesktop}
      alt="Special offer"
      className="block md:hidden max-h-[85vh] w-auto max-w-[92vw] rounded-2xl object-contain"
    />
  );

  return (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 animate-fade-in"
      onClick={close}
    >
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={close}
          aria-label="Close ad"
          className="absolute -top-3 -right-3 z-10 h-9 w-9 rounded-full bg-cream-deep border border-cream-line text-ink shadow-lg flex items-center justify-center hover:bg-cream-line transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {linkUrl ? (
          <a href={linkUrl} onClick={close}>
            {image}
            {mobileImage}
          </a>
        ) : (
          <>
            {image}
            {mobileImage}
          </>
        )}
      </div>
    </div>
  );
}
