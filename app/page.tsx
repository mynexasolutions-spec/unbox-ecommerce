import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import CouponsBanner from "@/components/CouponsBanner";
import Products from "@/components/Products";
import WhyUs from "@/components/WhyUs";
import PromoBanner from "@/components/PromoBanner";
import HomeFaqs from "@/components/HomeFaqs";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import HomeBanner from "@/components/HomeBanner";
import FeaturedProduct from "@/components/FeaturedProduct";
import { createClient } from "@/lib/supabase/server";
import { getCoupons } from "@/actions/admin/coupons";
import { getHomeBannerEnabled, getHomeBannerImages } from "@/actions/admin/homeBanner";
import { getFeaturedProductConfig, getFeaturedProductFeatures } from "@/actions/admin/featuredProduct";
import { getGlobalFaqs } from "@/actions/global_faqs";

export default async function Home() {
  const supabase = await createClient();

  // Fetch active hero slides
  const { data: heroSlides } = await supabase
    .from("hero_slides")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  // Fetch active categories
  const { data: categoriesData } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true);

  // Fetch product counts per category for badges
  const { data: allProducts } = await supabase
    .from("products")
    .select("category_id")
    .eq("is_active", true);

  const productCounts = (allProducts || []).reduce((acc: any, p: any) => {
    acc[p.category_id] = (acc[p.category_id] || 0) + 1;
    return acc;
  }, {});

  const categories = (categoriesData || []).map((c: any) => ({
    ...c,
    count: `${productCounts[c.id] || 0} toys`,
  }));

  // Fetch featured products for "Best Selling Toys"
  const { data: products } = await supabase
    .from("products")
    .select(`
      id, name, slug, category_id, is_featured, is_active, badge, rating, price, oldPrice, featured_image_url,
      product_images ( image_url ),
      product_variants ( price, original_price )
    `)
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(10);

  const formattedProducts = (products || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    category_id: p.category_id,
    image_url: p.product_images?.[0]?.image_url || p.featured_image_url || "/image.png",
    price: p.product_variants?.[0]?.price || p.price || 0,
    oldPrice: p.product_variants?.[0]?.original_price || p.oldPrice || undefined,
    badge: p.badge,
    rating: p.rating || 5,
  }));

  // Fetch active coupons for the prepaid discount banner
  const coupons = await getCoupons();
  const activeCoupons = coupons.filter((c) => c.is_active);
  // Promo bar at the bottom highlights the best (highest value) active coupon; hidden entirely if none.
  const bestCoupon = activeCoupons.length > 0
    ? [...activeCoupons].sort((a, b) => b.value - a.value)[0]
    : null;

  // Fetch the promotional banner shown between "View All Products" and "Why Parents Love Us"
  const [homeBannerEnabled, homeBannerImages] = await Promise.all([
    getHomeBannerEnabled(),
    getHomeBannerImages(),
  ]);
  const activeHomeBannerImages = (homeBannerImages || []).filter((img: any) => img.is_active);

  // Fetch the "Featured Product" spotlight card shown just below the hero section
  const [featuredProductConfig, featuredProductFeatures] = await Promise.all([
    getFeaturedProductConfig(),
    getFeaturedProductFeatures(),
  ]);
  const showFeaturedProduct = !!(featuredProductConfig?.is_enabled && featuredProductConfig?.image_url);

  // Fetch global FAQs shown near the bottom of the homepage (falls back to
  // defaults inside HomeFaqs if none are configured in the database yet)
  const globalFaqsResult = await getGlobalFaqs();
  const globalFaqs = globalFaqsResult.success ? (globalFaqsResult.data || []) : [];

  return (
    <main className="overflow-x-hidden bg-cream">
      <Header />
      <Hero slides={heroSlides || []} />
      {showFeaturedProduct && (
        <FeaturedProduct
          badgeText={featuredProductConfig!.badge_text}
          imageUrl={featuredProductConfig!.image_url!}
          productName={featuredProductConfig!.product_name}
          tagline={featuredProductConfig!.tagline}
          price={featuredProductConfig!.price}
          oldPrice={featuredProductConfig!.old_price}
          buttonText={featuredProductConfig!.button_text}
          buttonLink={featuredProductConfig!.button_link}
          viewAllLink={featuredProductConfig!.view_all_link}
          features={featuredProductFeatures}
        />
      )}
      <Categories categories={categories || []} />
      <CouponsBanner coupons={coupons} />
      <Products products={formattedProducts} categories={categories || []} />
      {homeBannerEnabled && activeHomeBannerImages.length > 0 && (
        <HomeBanner images={activeHomeBannerImages} />
      )}
      <WhyUs />
      <HomeFaqs faqs={globalFaqs} />
      <PromoBanner coupon={bestCoupon} />
      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
