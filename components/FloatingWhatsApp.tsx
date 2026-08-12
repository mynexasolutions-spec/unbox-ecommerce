"use client";

import { useEffect, useState } from "react";
import { IconWhatsapp } from "./Icons";
import { SITE } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

export default function FloatingWhatsApp() {
  const [whatsappNumber, setWhatsappNumber] = useState(SITE.whatsapp);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase
      .from("site_settings")
      .select("key, value")
      .eq("key", "phone")
      .single()
      .then(({ data }) => {
        if (data && data.value) {
          // Clean non-digit characters from the phone number
          const digits = data.value.replace(/\D/g, "");
          if (digits.length === 10) {
            setWhatsappNumber(`91${digits}`);
          } else {
            setWhatsappNumber(digits);
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        SITE.whatsappMessage
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Unbox Society on WhatsApp"
      className="fixed bottom-5 right-5 md:bottom-7 md:right-7 z-40 h-14 w-14 md:h-16 md:w-16 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_10px_30px_-8px_rgba(37,211,102,0.55)] hover:scale-105 transition-transform"
    >
      <IconWhatsapp className="w-7 h-7 md:w-8 md:h-8" />
    </a>
  );
}
