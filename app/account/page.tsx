import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/actions/auth";
import AccountTabs from "./_components/AccountTabs";
import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";

export const metadata = {
  title: "My Account | Unbox Society",
};

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/account");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, phone")
    .eq("id", user.id)
    .maybeSingle();

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, order_number, total_amount, order_status, payment_status, payment_method, created_at, tracking_number, courier_name, tracking_url, order_items ( product_id, product_name, variant_name, quantity )"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // order_items.product_id has no DB foreign key to products (some legacy/mock
  // rows may not resolve), so look product images up separately rather than embedding.
  const productIds = Array.from(
    new Set(
      (orders || []).flatMap((o: any) => (o.order_items || []).map((i: any) => i.product_id)).filter(Boolean)
    )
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
      <main className="relative min-h-screen overflow-hidden bg-cream pb-24 pt-14">
        {/* Ambient background glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[5%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[120px]" />
          <div className="absolute top-[35%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald/5 blur-[150px]" />
          <div className="absolute bottom-[5%] left-[20%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[130px]" />
        </div>

        <div className="relative max-w-wrap mx-auto px-5 md:px-[8%]">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 border-b border-cream-line pb-8">
            <div className="min-w-0">
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-ink">
                My <span className="gradient-gold-text">Account</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-ink/50 font-light break-words">
                {profile?.full_name || "Unbox Society Customer"} · {profile?.email}
              </p>
            </div>
            <form action={logout} className="sm:shrink-0">
              <button
                type="submit"
                className="group flex w-fit items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-red-600 transition-all duration-300 hover:border-red-300 hover:bg-red-100 hover:text-red-700 hover:-translate-y-0.5"
              >
                <LogOut className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                Log Out
              </button>
            </form>
          </div>

          <AccountTabs profile={profile} orders={orders || []} productsById={productsById} />
        </div>
      </main>
      <Footer />
    </>
  );
}
