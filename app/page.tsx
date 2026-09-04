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
import FeaturedProduct from "@/components/FeaturedProduct";
import ScrollingMarquee from "@/components/ScrollingMarquee";
import { createClient } from "@/lib/supabase/server";
import ProductViewSection from "@/app/shop/[id]/_components/ProductViewSection";
import { getCoupons } from "@/actions/admin/coupons";
import { getFeaturedProductConfig, getFeaturedProductFeatures } from "@/actions/admin/featuredProduct";
import { getGlobalFaqs, getFaqSectionConfig } from "@/actions/global_faqs";
import { getAnnouncement } from "@/actions/admin/announcements";
import { getHeroSettings } from "@/actions/admin/hero";
import { getShippingSettings } from "@/actions/admin/shipping";

export default async function Home() {
  const announcement = await getAnnouncement();
  const supabase = await createClient();

  // Fetch active hero slides
  const { data: heroSlides } = await supabase
    .from("hero_slides")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  // Fetch admin-customizable hero section content (badge, fallback heading,
  // secondary button, trust tags, testimonial, trust bar)
  const heroSettings = await getHeroSettings();

  // Fetch active categories
  const { data: categoriesData } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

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

  const { data: homeApprovedReviews } = await supabase
    .from("reviews")
    .select("product_id, rating")
    .eq("is_approved", true);

  const homeReviewsMap: Record<string, { sum: number; count: number }> = {};
  if (homeApprovedReviews) {
    homeApprovedReviews.forEach((r: any) => {
      if (!homeReviewsMap[r.product_id]) {
        homeReviewsMap[r.product_id] = { sum: 0, count: 0 };
      }
      homeReviewsMap[r.product_id].sum += Number(r.rating || 0);
      homeReviewsMap[r.product_id].count += 1;
    });
  }

  const formattedProducts = (products || []).map((p: any) => {
    const revStat = homeReviewsMap[p.id];
    let calculatedRating = 0;
    let computedReviewCount = 0;

    if (revStat && revStat.count > 0) {
      calculatedRating = Number((revStat.sum / revStat.count).toFixed(1));
      computedReviewCount = revStat.count;
    }

    return {
      id: p.id,
      name: p.name,
      category_id: p.category_id,
      image_url: p.product_images?.[0]?.image_url || p.featured_image_url || "/image.png",
      images: (p.product_images || []).map((img: any) => img.image_url).filter(Boolean),
      price: p.product_variants?.[0]?.price || p.price || 0,
      oldPrice: p.product_variants?.[0]?.original_price || p.oldPrice || undefined,
      badge: p.badge,
      rating: calculatedRating,
      reviewCount: computedReviewCount,
    };
  });

  // Fetch active coupons for the prepaid discount banner
  const coupons = await getCoupons();
  const activeCoupons = coupons.filter((c) => c.is_active);
  // Promo bar at the bottom highlights the best (highest value) active coupon; hidden entirely if none.
  const bestCoupon = activeCoupons.length > 0
    ? [...activeCoupons].sort((a, b) => b.value - a.value)[0]
    : null;


  // Fetch the "Featured Product" spotlight card shown just below the hero section
  const [featuredProductConfig, featuredProductFeatures] = await Promise.all([
    getFeaturedProductConfig(),
    getFeaturedProductFeatures(),
  ]);
  const showFeaturedProduct = !!(featuredProductConfig?.is_enabled && (featuredProductConfig?.product_id || featuredProductConfig?.image_url));

  // Fetch matching product details from the database
  let matchedProduct: any = null;
  let galleryImages: string[] = [];
  let spotlightFeatures: any[] = [];

  if (showFeaturedProduct) {
    if (featuredProductConfig?.product_id) {
      const { data } = await supabase
        .from("products")
        .select(`
          id, name, price, "oldPrice", badge, rating, short_description, description, featured_image_url, image_url, category_id,
          show_bundle_checkout, bundle_buy2_text, bundle_buy1_text, bundle_buy1_discount, gift_wrap_price, gift_wrap_enabled, stock_alert_text,
          prepaid_discount_enabled, prepaid_discount_amount,
          product_images ( image_url ),
          product_variants ( id, variant_name, price, original_price, stock_quantity ),
          product_information ( label, value, display_order )
        `)
        .eq("id", featuredProductConfig.product_id)
        .maybeSingle();

      matchedProduct = data;
    } else if (featuredProductConfig?.product_name) {
      const { data } = await supabase
        .from("products")
        .select(`
          id, name, price, "oldPrice", badge, rating, short_description, description, featured_image_url, image_url, category_id,
          show_bundle_checkout, bundle_buy2_text, bundle_buy1_text, bundle_buy1_discount, gift_wrap_price, gift_wrap_enabled, stock_alert_text,
          prepaid_discount_enabled, prepaid_discount_amount,
          product_images ( image_url ),
          product_variants ( id, variant_name, price, original_price, stock_quantity ),
          product_information ( label, value, display_order )
        `)
        .ilike("name", featuredProductConfig.product_name)
        .limit(1)
        .maybeSingle();

      matchedProduct = data;
    }

    if (matchedProduct) {
      if (matchedProduct.product_images) {
        galleryImages = matchedProduct.product_images
          .map((img: any) => img.image_url)
          .filter(Boolean);
      }
      if (matchedProduct.product_information) {
        spotlightFeatures = matchedProduct.product_information
          .sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))
          .map((info: any, idx: number) => ({
            id: String(idx),
            icon: info.label,
            label: info.value
          }));
      }

      // Fetch real average rating from approved reviews
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('rating')
        .eq('product_id', matchedProduct.id)
        .eq('is_approved', true);
      if (reviewsData && reviewsData.length > 0) {
        const avg = reviewsData.reduce((acc: number, r: any) => acc + r.rating, 0) / reviewsData.length;
        matchedProduct._avgRating = Number(avg.toFixed(1));
        matchedProduct._reviewCount = reviewsData.length;
      } else {
        matchedProduct._avgRating = null;
        matchedProduct._reviewCount = 0;
      }
    }
  }

  // Resolve the prepaid discount amount applicable to the featured product
  const shippingSettings = await getShippingSettings();
  const onlineDiscountScope = shippingSettings.online_discount_scope ?? 'all';
  const featuredPrepaidDiscount = matchedProduct
    ? (onlineDiscountScope === 'specific'
        ? (matchedProduct.prepaid_discount_enabled
            ? Number(matchedProduct.prepaid_discount_amount ?? shippingSettings.online_discount ?? 0)
            : 0)
        : Number(shippingSettings.online_discount ?? 0))
    : 0;

  // Find category name from the loaded categories list
  const matchedCategoryName = matchedProduct && categories
    ? categories.find((c: any) => c.id === matchedProduct.category_id)?.name
    : "Spotlight";

  // Fallbacks if not connected to a database product
  const finalBadgeText = matchedProduct ? matchedProduct.badge : featuredProductConfig?.badge_text;
  const finalImageUrl = matchedProduct ? (matchedProduct.featured_image_url || matchedProduct.image_url) : featuredProductConfig?.image_url;
  const finalProductName = matchedProduct ? matchedProduct.name : featuredProductConfig?.product_name;
  const finalTagline = matchedProduct ? matchedProduct.short_description : featuredProductConfig?.tagline;
  const finalPrice = matchedProduct ? matchedProduct.price : featuredProductConfig?.price;
  const finalOldPrice = matchedProduct ? matchedProduct.oldPrice : featuredProductConfig?.old_price;
  const finalFeatures = matchedProduct ? spotlightFeatures : featuredProductFeatures;
  const finalBundleBuy2Text = matchedProduct ? matchedProduct.bundle_buy2_text : featuredProductConfig?.bundle_buy2_text;
  const finalBundleBuy1Text = matchedProduct ? matchedProduct.bundle_buy1_text : featuredProductConfig?.bundle_buy1_text;
  const finalBundleBuy1Discount = matchedProduct ? matchedProduct.bundle_buy1_discount : featuredProductConfig?.bundle_buy1_discount;
  const finalGiftWrapPrice = matchedProduct ? matchedProduct.gift_wrap_price : featuredProductConfig?.gift_wrap_price;
  const finalStockAlertText = matchedProduct ? matchedProduct.stock_alert_text : featuredProductConfig?.stock_alert_text;
  const finalImages = matchedProduct && galleryImages.length > 0 ? galleryImages : [featuredProductConfig?.image_url!].filter(Boolean);

  // Fetch global FAQs shown near the bottom of the homepage (falls back to
  // defaults inside HomeFaqs if none are configured in the database yet)
  const [globalFaqsResult, faqSectionConfig] = await Promise.all([
    getGlobalFaqs(),
    getFaqSectionConfig(),
  ]);
  const globalFaqs = globalFaqsResult.success ? (globalFaqsResult.data || []) : [];

  return (
    <>
      <Header />
      <main className="overflow-x-hidden bg-cream">
        <Hero slides={heroSlides || []} settings={heroSettings} />
        <ScrollingMarquee text={announcement?.marquee_text} />
        <Products products={formattedProducts} categories={categories || []} />
        <Categories categories={categories || []} />
        {showFeaturedProduct && matchedProduct && (
          <section className="relative py-16 md:py-24 px-4 sm:px-6 md:px-[8%] border-t border-orange-100 bg-[#fffbfc] overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-[20%] left-[-15%] w-[450px] md:w-[600px] h-[450px] md:h-[600px] rounded-full bg-orange-100/40 blur-[120px] pointer-events-none animate-pulse" />
              <div className="absolute bottom-[10%] right-[-15%] w-[450px] md:w-[600px] h-[450px] md:h-[600px] rounded-full bg-orange-100/40 blur-[120px] pointer-events-none animate-pulse" />
            </div>

            <div className="relative w-full max-w-wrap mx-auto bg-white border border-orange-100/80 rounded-3xl p-6 md:p-10 lg:p-14 shadow-[0_24px_70px_rgba(255,94,132,0.06)]">
              <ProductViewSection
                product={{
                  id: matchedProduct.id,
                  name: matchedProduct.name,
                  badge: matchedProduct.badge,
                  rating: matchedProduct._avgRating,
                  short_description: matchedProduct.short_description,
                  description: matchedProduct.description,
                  price: matchedProduct.price,
                  oldPrice: matchedProduct.oldPrice,
                  show_bundle_checkout: matchedProduct.show_bundle_checkout,
                  bundle_buy2_text: matchedProduct.bundle_buy2_text,
                  bundle_buy1_text: matchedProduct.bundle_buy1_text,
                  bundle_buy1_discount: matchedProduct.bundle_buy1_discount ? Number(matchedProduct.bundle_buy1_discount) : undefined,
                  gift_wrap_price: matchedProduct.gift_wrap_price ? Number(matchedProduct.gift_wrap_price) : undefined,
                  gift_wrap_enabled: matchedProduct.gift_wrap_enabled,
                  stock_alert_text: matchedProduct.stock_alert_text,
                }}
                images={matchedProduct.product_images?.map((img: any) => ({ image_url: img.image_url })) || []}
                variants={matchedProduct.product_variants || []}
                information={matchedProduct.product_information || []}
                categoryName={matchedCategoryName || "Spotlight"}
                avgRating={matchedProduct._avgRating}
                reviewCount={matchedProduct._reviewCount}
                prepaidDiscount={featuredPrepaidDiscount}
              />
            </div>
          </section>
        )}
        <WhyUs />
        <HomeFaqs
          faqs={globalFaqs}
          eyebrow={faqSectionConfig.eyebrow}
          title={faqSectionConfig.title}
          subtitle={faqSectionConfig.subtitle}
        />
        <Footer />
        <FloatingWhatsApp />
      </main>
    </>
  );
}
