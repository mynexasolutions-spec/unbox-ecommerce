import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import ProductForm from '../../_components/ProductForm'
import ProductInfoEditor from '../../_components/ProductInfoEditor'
import ProductFaqEditor from '../../_components/ProductFaqEditor'
import { ProductVariantsEditor } from '../../_components/ProductVariantsEditor'
import { ProductImagesEditor } from '../../_components/ProductImagesEditor'
import { ProductStoryBlocksEditor } from '../../_components/ProductStoryBlocksEditor'

export const metadata: Metadata = {
  title: 'Edit Product',
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [productRes, categoriesRes, otherProductsRes, infoRes, faqRes, variantsRes, imagesRes, storyBlocksRes] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).single(),
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('name'),
    supabase
      .from('products')
      .select('id, name, color_group_id')
      .neq('id', id)
      .order('name'),
    supabase
      .from('product_information')
      .select('*')
      .eq('product_id', id)
      .order('display_order'),
    supabase
      .from('product_faqs')
      .select('*')
      .eq('product_id', id)
      .order('display_order'),
    supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', id)
      .order('created_at'),
    supabase
      .from('product_images')
      .select('*')
      .eq('product_id', id)
      .order('sort_order'),
    supabase
      .from('product_story_blocks')
      .select('*')
      .eq('product_id', id)
      .order('sort_order'),
  ])

  if (!productRes.data) {
    notFound()
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Edit Product</h1>
        <p className="text-stone-500 text-sm mt-0.5">
          Update &quot;{productRes.data.name}&quot;
        </p>
      </div>

      <ProductForm
        product={productRes.data}
        categories={categoriesRes.data || []}
        otherProducts={otherProductsRes.data || []}
        hasVariants={(variantsRes.data || []).length > 0}
      />

      {/* Additional Info & FAQs only shown when editing */}
      <ProductInfoEditor
        productId={id}
        initialItems={infoRes.data || []}
      />

      <div id="product-variants-section" className="bg-white p-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl scroll-mt-6">
        <ProductVariantsEditor
          productId={id}
          variants={variantsRes.data || []}
        />
      </div>

      <div className="bg-white p-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl">
        <ProductImagesEditor
          product={productRes.data}
          images={imagesRes.data || []}
        />
      </div>

      <div className="bg-white p-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl">
        <ProductStoryBlocksEditor
          productId={id}
          blocks={storyBlocksRes.data || []}
        />
      </div>

      <ProductFaqEditor
        productId={id}
        initialItems={faqRes.data || []}
        initialUseGlobal={productRes.data.use_global_faqs}
      />
    </div>
  )
}
