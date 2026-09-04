import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ShopGrid from './_components/ShopGrid'
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: 'Shop Collection | Unbox Society',
  description: 'Browse our full collection of fun finds and giftable surprises — desk toys, plushies, gadgets and more.',
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string; search?: string; featured?: string }
}) {
  const supabase = await createClient();

  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams.search || '';
  const featuredOnly = resolvedSearchParams.featured === 'true';

  let productsQuery = supabase
    .from("products")
    .select(`
      id, name, slug, category_id, is_active, badge, rating, price, oldPrice, featured_image_url, color_group_id, created_at,
      product_images ( image_url ),
      product_variants ( price, original_price )
    `)
    .eq("is_active", true)
    .order('created_at', { ascending: false });

  if (searchQuery) {
    productsQuery = productsQuery.ilike('name', `%${searchQuery}%`);
  }

  if (featuredOnly) {
    productsQuery = productsQuery.eq('is_featured', true);
  }

  const { data: productsData, error: productsError } = await productsQuery;
  if (productsError) {
    console.error("Error fetching products:", productsError);
  }

  const { data: approvedReviews } = await supabase
    .from("reviews")
    .select("product_id, rating")
    .eq("is_approved", true);

  const reviewsMap: Record<string, { sum: number; count: number }> = {};
  if (approvedReviews) {
    approvedReviews.forEach((r: any) => {
      if (!reviewsMap[r.product_id]) {
        reviewsMap[r.product_id] = { sum: 0, count: 0 };
      }
      reviewsMap[r.product_id].sum += Number(r.rating || 0);
      reviewsMap[r.product_id].count += 1;
    });
  }

  const { data: categoriesData } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  const colorGroupCounts = (productsData || []).reduce((acc: any, p: any) => {
    if (p.color_group_id) acc[p.color_group_id] = (acc[p.color_group_id] || 0) + 1;
    return acc;
  }, {});

  const products = (productsData || []).map((p: any) => {
    const revStat = reviewsMap[p.id];
    let calculatedRating = 0;
    let computedReviewCount = 0;

    if (revStat && revStat.count > 0) {
      calculatedRating = Number((revStat.sum / revStat.count).toFixed(1));
      computedReviewCount = revStat.count;
    }

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      category_id: p.category_id,
      is_active: p.is_active,
      image_url: p.product_images?.[0]?.image_url || p.featured_image_url || "/image.png",
      images: (p.product_images || []).map((img: any) => img.image_url).filter(Boolean),
      price: p.product_variants?.[0]?.price || p.price || 0,
      oldPrice: p.product_variants?.[0]?.original_price || p.oldPrice || undefined,
      badge: p.badge,
      rating: calculatedRating,
      reviewCount: computedReviewCount,
      colorCount: p.color_group_id ? colorGroupCounts[p.color_group_id] || 1 : 1,
    };
  });

  const categories = categoriesData || [];
  const selectedCategory = resolvedSearchParams.category || ''

  return (
    <>
      <Header />
      <main className="min-h-screen bg-cream">
        
        {/* Shop Hero Banner */}
        <section className="grain relative w-full py-16 md:py-24 flex items-center justify-center overflow-hidden bg-cream bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(255,94,132,0.12),transparent_70%)] border-b border-cream-line/30">
          {/* Ambient glows */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-[-20%] left-[-8%] w-[420px] h-[420px] rounded-full bg-gold/15 blur-[130px] animate-floatSlow" />
            <div
              className="absolute bottom-[-25%] right-[-8%] w-[460px] h-[460px] rounded-full bg-emerald/10 blur-[140px] animate-floatSlow"
              style={{ animationDelay: "-3s" }}
            />
          </div>
          <span className="absolute -bottom-6 right-8 text-[7rem] opacity-10 select-none rotate-[8deg] pointer-events-none">🧸</span>

          <div className="relative z-10 text-center px-5">
            <div className="eyebrow justify-center inline-flex items-center gap-2 mb-3">
              <span className="h-px w-6 bg-gold/50" />
              Complete Collection
              <span className="h-px w-6 bg-gold/50" />
            </div>
            <h1 className="font-display font-bold text-4xl md:text-5xl lg:text-6xl tracking-wide">
              <span className="gradient-gold-text drop-shadow-[0_0_25px_rgba(255,94,132,0.25)]">Gifts for Your Favorite Person</span>
            </h1>
            <p className="mt-4 text-ink/65 font-body text-sm md:text-base max-w-xl mx-auto leading-relaxed font-light">
              Thoughtful surprises, cute tokens & cozy gifts handpacked to close the distance between you and your partner.
            </p>
          </div>
        </section>

        <div className="max-w-wrap mx-auto px-5 md:px-8 py-10 md:py-16">

          <ShopGrid 
            initialProducts={products} 
            categories={categories} 
            selectedCategory={selectedCategory} 
          />

        </div>
      </main>
      <Footer />
    </>
  )
}
