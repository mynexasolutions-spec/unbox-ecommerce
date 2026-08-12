"use client";

import { useState } from "react";
import { Image as ImageIcon, Flame, Megaphone, HelpCircle } from "lucide-react";
import { HeroSlideList } from "../../hero-slides/_components/HeroSlideList";
import { HeroSettingsForm } from "../../hero-slides/_components/HeroSettingsForm";
import { FeaturedProductManager } from "../../featured-product/_components/FeaturedProductManager";
import { AnnouncementForm } from "../../announcements/_components/AnnouncementForm";
import { GlobalFaqsEditor } from "@/components/admin/GlobalFaqsEditor";

interface HomepageCustomizerTabsProps {
  slides: any[];
  heroSettings: any;
  featuredConfig: any;
  featuredFeatures: any[];
  featuredProductList: { id: string; name: string; image_url?: string | null }[];
  announcement: any;
  faqs: any[];
  faqSectionConfig: any;
}

export default function HomepageCustomizerTabs({
  slides,
  heroSettings,
  featuredConfig,
  featuredFeatures,
  featuredProductList,
  announcement,
  faqs,
  faqSectionConfig,
}: HomepageCustomizerTabsProps) {
  const [activeTab, setActiveTab] = useState<"hero" | "spotlight" | "announcements" | "faqs">("hero");

  const tabs = [
    { id: "hero" as const, label: "Hero Banner Collage", icon: ImageIcon },
    { id: "spotlight" as const, label: "Spotlight Product Checkout", icon: Flame },
    { id: "announcements" as const, label: "Announcements & Ads", icon: Megaphone },
    { id: "faqs" as const, label: "Homepage FAQs", icon: HelpCircle },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-px">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-t-xl border-t border-x -mb-px transition-all duration-200 ${
                isActive
                  ? "bg-white border-stone-200 text-teal-800 shadow-sm"
                  : "bg-transparent border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              <Icon className={`w-4.5 h-4.5 ${isActive ? "text-teal-800" : "text-stone-400"}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-sm min-h-[400px]">
        {activeTab === "hero" && (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-stone-900">Hero Section Settings</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Manage hero text, badges, trust tags, testimonial and trust bar items.
              </p>
            </div>
            <HeroSettingsForm initialSettings={heroSettings} />
            <div className="border-t border-stone-200 pt-6">
              <h3 className="text-base font-bold text-stone-900 mb-1">Slide Images</h3>
              <p className="text-xs text-stone-500 mb-4">
                Upload and manage the dynamic rotating images showcased on the hero banner.
              </p>
              <HeroSlideList initialSlides={slides} />
            </div>
          </div>
        )}

        {activeTab === "spotlight" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-stone-900">Spotlight Product Checkout</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Configure pricing, savings badge, bullet features, and direct bundle order buttons for the homepage checkout widget.
              </p>
            </div>
            <FeaturedProductManager
              initialConfig={featuredConfig}
              initialFeatures={featuredFeatures}
              productList={featuredProductList}
            />
          </div>
        )}

        {activeTab === "announcements" && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h3 className="text-lg font-bold text-stone-900">Header Announcement Message</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Set active banner text, promo values, popup advertisement alerts, and custom visual slide properties.
              </p>
            </div>
            <AnnouncementForm
              initialMessage={announcement?.message || ""}
              initialIsActive={announcement?.is_active || false}
              initialMarqueeText={announcement?.marquee_text || null}
            />
          </div>
        )}

        {activeTab === "faqs" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-stone-900">Storefront FAQs</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Edit storefront accordion questions, headings, and descriptions dynamically.
              </p>
            </div>
            <div className="pt-2">
              <GlobalFaqsEditor
                initialFaqs={faqs || []}
                faqSectionConfig={faqSectionConfig}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
