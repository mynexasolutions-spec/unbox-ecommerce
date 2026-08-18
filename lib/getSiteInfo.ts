import { createClient } from "@/lib/supabase/server";
import { SITE } from "@/lib/data";

// Same source of truth the Footer/FloatingWhatsApp/Contact components use
// client-side (the site_settings table, admin-editable at
// /admin/settings/site-info), just fetched server-side for pages that render
// on the server. Falls back to the static SITE defaults if nothing's been
// customized yet.
export async function getSiteInfo() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value");

  const map: Record<string, string> = {};
  (data || []).forEach((row: any) => {
    map[row.key] = row.value;
  });

  const email = map["email"] || SITE.email;
  const phone = map["phone"] || SITE.phone;

  const digits = phone.replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits || SITE.whatsapp;

  return { email, phone, whatsapp };
}
