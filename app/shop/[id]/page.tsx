import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ProductViewSection from './_components/ProductViewSection'
import ProductReviews from './_components/ProductReviews'
import Products from '@/components/Products'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { createClient } from "@/lib/supabase/server"
import { getShippingSettings } from "@/actions/admin/shipping"

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { id } = await params;

  // Try fetching by ID first, then fallback to slug if the URL uses a slug
  let { data: productData } = await supabase
    .from("products")
    .select(`
      id, name, slug, category_id, is_active, badge, rating, price, "oldPrice", short_description, description, featured_image_url, color_group_id, color_hex,
      show_bundle_checkout, bundle_buy2_text, bundle_buy1_text, bundle_buy1_discount, gift_wrap_price, gift_wrap_enabled, stock_alert_text, video_urls, video_caption,
      prepaid_discount_enabled, prepaid_discount_amount,
      product_images ( image_url ),
      product_variants ( id, variant_name, price, original_price, stock_quantity ),
      product_information ( label, value, display_order ),
      product_faqs ( question, answer, display_order ),
      product_story_blocks ( caption, media_type, media_url, sort_order )
    `)
    .eq("id", id)
    .single();

  if (!productData) {
    const { data: slugProduct } = await supabase
      .from("products")
      .select(`
        id, name, slug, category_id, is_active, badge, rating, price, "oldPrice", short_description, description, featured_image_url, color_group_id, color_hex,
        show_bundle_checkout, bundle_buy2_text, bundle_buy1_text, bundle_buy1_discount, gift_wrap_price, gift_wrap_enabled, stock_alert_text, video_urls, video_caption,
        prepaid_discount_enabled, prepaid_discount_amount,
        product_images ( image_url ),
        product_variants ( id, variant_name, price, original_price, stock_quantity ),
        product_information ( label, value, display_order ),
        product_faqs ( question, answer, display_order )
      `)
      .eq("slug", id)
      .single();

    productData = slugProduct;
  }

  if (!productData || !productData.is_active) notFound();

  const { data: category } = await supabase
    .from("categories")
    .select("name")
    .eq("id", productData.category_id)
    .single();

  const categoryName = category?.name || productData.category_id;

  // Compile image array
  let images: { image_url: string }[] = []
  if (productData.product_images && productData.product_images.length > 0) {
    images = productData.product_images
  } else if (productData.featured_image_url) {
    images = [{ image_url: productData.featured_image_url }]
  }

  // Compile information
  let information = productData.product_information || []
  information.sort((a: any, b: any) => a.display_order - b.display_order)

  let faqs = productData.product_faqs || []
  // Add a default FAQ if none exist just to populate the section as requested
  if (faqs.length === 0) {
    faqs.push({
      question: "How long does shipping take?",
      answer: "We typically process and ship orders within 2-3 business days. Delivery times vary based on your location.",
      display_order: 1
    })
    faqs.push({
      question: "What is your return policy?",
      answer: "We offer a 7-day return policy for unused items in their original packaging.",
      display_order: 2
    })
  }
  faqs.sort((a: any, b: any) => a.display_order - b.display_order)

  // Filter out inactive or out-of-stock variants if we want to be strict,
  // but let's just pass them down and disable out-of-stock ones
  const variants = productData.product_variants || []

  // Fetch other colors of this same design (color group)
  let colorOptions: any[] = []
  if (productData.color_group_id) {
    const { data: colorGroupProducts } = await supabase
      .from("products")
      .select(`
        id, name, color_hex, featured_image_url,
        product_images ( image_url )
      `)
      .eq("color_group_id", productData.color_group_id)
      .eq("is_active", true)
      .order("created_at", { ascending: true })

    colorOptions = (colorGroupProducts || []).map((p: any) => ({
      id: p.id,
      name: p.name,
      color_hex: p.color_hex,
      image_url: p.product_images?.[0]?.image_url || p.featured_image_url || "/image.png",
    }))
  }

  // Fetch similar products
  const { data: similarProductsData } = await supabase
    .from("products")
    .select(`
      id, name, slug, category_id, is_active, badge, rating, price, "oldPrice", featured_image_url,
      product_images ( image_url ),
      product_variants ( price, original_price )
    `)
    .eq("is_active", true)
    .eq("category_id", productData.category_id)
    .neq("id", productData.id)
    .limit(4);

  const similarProducts = similarProductsData?.map((p: any) => ({
    id: p.id,
    name: p.name,
    category_id: p.category_id,
    image_url: p.featured_image_url || (p.product_images?.[0]?.image_url) || "/image.png",
    badge: p.badge,
    price: p.product_variants?.[0]?.price || p.price || 0,
    oldPrice: p.product_variants?.[0]?.original_price || p.oldPrice || undefined
  })) || [];

  // Fetch Reviews
  const { data: reviewsData } = await supabase
    .from('reviews')
    .select(`
      id, rating, comment, created_at, image_urls,
      profiles:user_id ( full_name )
    `)
    .eq('product_id', productData.id)
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  const reviews = reviewsData || [];

  // Fetch Linked Color Variant Products (sharing same color_group_id)
  let colorVariants: any[] = []
  if (productData.color_group_id) {
    const { data: variantsData } = await supabase
      .from('products')
      .select('id, name, slug, color_hex')
      .eq('color_group_id', productData.color_group_id)
      .eq('is_active', true)
    colorVariants = variantsData || []
  }

  // Resolve the prepaid discount amount applicable to this specific product
  const shippingSettings = await getShippingSettings()
  const onlineDiscountScope = shippingSettings.online_discount_scope ?? 'all'
  const prepaidDiscount = onlineDiscountScope === 'specific'
    ? (productData.prepaid_discount_enabled
        ? Number(productData.prepaid_discount_amount ?? shippingSettings.online_discount ?? 0)
        : 0)
    : Number(shippingSettings.online_discount ?? 0)

  const totalReviewsCount = reviews.length;
  const avgRating = totalReviewsCount > 0
    ? Number((reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / totalReviewsCount).toFixed(1))
    : null; // null means no reviews yet — don't show fake rating

  return (
    <>
      <Header />
      <main className="grain relative min-h-screen overflow-hidden bg-cream pt-8 pb-16 md:pt-12 md:pb-24">
        {/* Ambient background glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[5%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[130px]" />
          <div className="absolute top-[45%] right-[-10%] w-[550px] h-[550px] rounded-full bg-emerald/5 blur-[150px]" />
          <div className="absolute bottom-[5%] left-[15%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[130px]" />
        </div>

        <div className="relative max-w-wrap mx-auto px-5 md:px-8">

          {/* Breadcrumbs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink/40 font-medium mb-10">
            <Link href="/" className="hover:text-gold transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3 text-ink/30" />
            <Link href="/shop" className="hover:text-gold transition-colors">Shop</Link>
            <ChevronRight className="w-3 h-3 text-ink/30" />
            <Link href={`/shop?category=${productData.category_id}`} className="hover:text-gold transition-colors capitalize">
              {categoryName}
            </Link>
            <ChevronRight className="w-3 h-3 text-ink/30" />
            <span className="text-gold font-bold">{productData.name}</span>
          </div>

          <ProductViewSection
            product={{
              id: productData.id,
              name: productData.name,
              badge: productData.badge,
              rating: avgRating,
              short_description: productData.short_description,
              description: productData.description,
              price: productData.price,
              oldPrice: productData.oldPrice,
              show_bundle_checkout: productData.show_bundle_checkout,
              bundle_buy2_text: productData.bundle_buy2_text,
              bundle_buy1_text: productData.bundle_buy1_text,
              bundle_buy1_discount: productData.bundle_buy1_discount ? Number(productData.bundle_buy1_discount) : undefined,
              gift_wrap_price: productData.gift_wrap_price ? Number(productData.gift_wrap_price) : undefined,
              gift_wrap_enabled: productData.gift_wrap_enabled,
              stock_alert_text: productData.stock_alert_text,
              video_urls: productData.video_urls,
              video_caption: productData.video_caption,
            }}
            images={images}
            variants={variants}
            information={information}
            categoryName={categoryName}
            colorVariants={colorVariants}
            avgRating={avgRating}
            reviewCount={totalReviewsCount}
            prepaidDiscount={prepaidDiscount}
            storyBlocks={
              (productData.product_story_blocks || [])
                .slice()
                .sort((a: any, b: any) => a.sort_order - b.sort_order)
            }
          />

        </div>

        {/* Similar Products — Products already renders its own full-width section
            with its own max-w-wrap + padding, so it must NOT be nested inside the
            page's own max-w-wrap wrapper above (that was double-padding it). */}
        {similarProducts.length > 0 && (
          <div className="mt-10 pt-10 border-t border-cream-line/30">
            <Products
              products={similarProducts}
              categories={[{ id: productData.category_id, name: categoryName }]}
              title="You might also like"
              subtitle="Explore similar styles from this collection."
            />
          </div>
        )}

        {/* Product Reviews */}
        <section className="mt-20 pt-10 border-t border-cream-line bg-cream">
          <div className="max-w-wrap mx-auto px-5 md:px-8">
            <div className="text-center max-w-xl mx-auto mb-10">
              <div className="eyebrow justify-center inline-flex items-center gap-2">
                <span className="h-px w-6 bg-gold" />
                Customer Voices
                <span className="h-px w-6 bg-gold" />
              </div>
              <h2 className="section-heading mt-4">Ratings &amp; Reviews</h2>
            </div>
            <ProductReviews productId={productData.id} initialReviews={reviews} />
          </div>
        </section>

        {/* Help & FAQs */}
        {faqs.length > 0 && (
          <section className="mt-20 pt-10 border-t border-cream-line bg-cream pb-16">
            <div className="max-w-wrap mx-auto px-5 md:px-8">
              <div className="text-center max-w-xl mx-auto mb-12">
                <div className="eyebrow justify-center inline-flex items-center gap-2">
                  <span className="h-px w-6 bg-gold" />
                  ★ Questions &amp; Answers
                  <span className="h-px w-6 bg-gold" />
                </div>
                <h2 className="section-heading mt-4">Common Questions</h2>
              </div>
              
              <div className="space-y-4 max-w-[800px] mx-auto">
                {faqs.map((faq: any, idx: number) => (
                  <details 
                    key={idx} 
                    className="group backdrop-blur-md bg-white/70 border border-cream-line open:border-gold/30 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.01)] open:bg-white transition-all duration-300 hover:border-gold/20"
                  >
                    <summary className="font-body font-extrabold text-ink text-[15px] sm:text-[16px] px-6 py-5 cursor-pointer flex justify-between items-center outline-none list-none [&::-webkit-details-marker]:hidden select-none transition-colors duration-300 group-hover:text-rose-500">
                      <span className="pr-4 leading-relaxed">{faq.question}</span>
                      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-stone-50 border border-stone-200/50 text-stone-600 transition-all duration-300 group-open:rotate-180 group-open:bg-rose-50 group-open:border-rose-100 group-open:text-rose-500 shadow-xs">
                        <svg fill="none" height="12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" width="12">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </summary>
                    <div className="px-6 pb-6 text-ink/70 text-sm sm:text-[14.5px] leading-relaxed border-t border-cream-line/35 pt-5 font-medium whitespace-pre-wrap">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
