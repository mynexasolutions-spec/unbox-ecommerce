import { createAdminClient } from "@/lib/supabase/admin";
import { getHeroSlides, getHeroSettings } from "@/actions/admin/hero";
import { getFeaturedProductConfig, getFeaturedProductFeatures } from "@/actions/admin/featuredProduct";
import { getAnnouncement } from "@/actions/admin/announcements";
import { getGlobalFaqs, getFaqSectionConfig } from "@/actions/global_faqs";
import HomepageCustomizerTabs from "./_components/HomepageCustomizerTabs";

export const metadata = {
  title: "Homepage Customizer | Admin Dashboard",
};

export default async function HomepageCustomizerPage() {
  const supabase = createAdminClient()

  const [slides, heroSettings, config, features, announcement, faqsRes, faqSectionConfig, productsResult] = await Promise.all([
    getHeroSlides(),
    getHeroSettings(),
    getFeaturedProductConfig(),
    getFeaturedProductFeatures(),
    getAnnouncement(),
    getGlobalFaqs(),
    getFaqSectionConfig(),
    supabase.from('products').select('id, name, image_url, featured_image_url, product_images(image_url)').order('name', { ascending: true }),
  ]);

  const products = (productsResult.data || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    image_url: p.featured_image_url || p.product_images?.[0]?.image_url || p.image_url || null
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 font-display">Homepage Customizer</h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage hero banners, spotlight checkout sections, scroll announcements, and store FAQs in a single, unified storefront hub.
        </p>
      </div>

      <HomepageCustomizerTabs
        slides={slides || []}
        heroSettings={heroSettings}
        featuredConfig={config}
        featuredFeatures={features || []}
        featuredProductList={products}
        announcement={announcement}
        faqs={faqsRes && Array.isArray(faqsRes.data) ? faqsRes.data : []}
        faqSectionConfig={faqSectionConfig}
      />
    </div>
  );
}
