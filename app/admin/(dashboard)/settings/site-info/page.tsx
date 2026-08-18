"use client";

import { useState, useEffect, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { updatePaymentToggles } from "@/actions/admin/shipping";
import { Loader2, Save, Instagram, Facebook, Mail, Phone, CheckCircle2, Globe, CreditCard, Truck, Building2, FileText, MapPin, User } from "lucide-react";

type Setting = { key: string; value: string; label: string };

const CONTACT_KEYS = ["email", "phone", "instagram", "facebook"];
const COMPANY_FIELDS: Setting[] = [
  { key: "gst_number", value: "", label: "GST Number (GSTIN)" },
  { key: "firm_name", value: "", label: "Firm Name" },
  { key: "legal_name", value: "", label: "Legal Name" },
  { key: "company_address", value: "", label: "Registered Company Address" },
];

const SETTING_ICONS: Record<string, any> = {
  email: Mail,
  phone: Phone,
  instagram: Instagram,
  facebook: Facebook,
  gst_number: FileText,
  firm_name: Building2,
  legal_name: User,
  company_address: MapPin,
};

export default function SiteInfoPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Payment method toggles
  const [codEnabled, setCodEnabled] = useState(true);
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(true);
  const [paymentPending, startPaymentTransition] = useTransition();
  const [paymentSaved, setPaymentSaved] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    const supabase = createClient();

    // Load text settings
    supabase
      .from("site_settings")
      .select("key, value, label")
      .then(({ data }) => {
        const existing = (data as Setting[]) || [];
        const missingCompanyFields = COMPANY_FIELDS.filter(
          (f) => !existing.some((s) => s.key === f.key)
        );
        setSettings([...existing, ...missingCompanyFields]);
        setLoading(false);
      });

    // Load payment toggles from settings table
    supabase
      .from("settings")
      .select("shipping")
      .single()
      .then(({ data }) => {
        if (data?.shipping) {
          setCodEnabled(data.shipping.cod_enabled !== false);
          setOnlinePaymentEnabled(data.shipping.online_payment_enabled !== false);
        }
      });
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) =>
      prev.map((s) => (s.key === key ? { ...s, value } : s))
    );
  };

  const handleSave = () => {
    setError("");
    setSaved(false);
    startTransition(async () => {
      const supabase = createClient();
      const updates = settings.map((s) =>
        supabase
          .from("site_settings")
          .upsert({ key: s.key, value: s.value, label: s.label, updated_at: new Date().toISOString() })
      );
      const results = await Promise.all(updates);
      const hasError = results.some((r: any) => r.error);
      if (hasError) {
        setError("Some settings failed to save. Please try again.");
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    });
  };

  const handleSavePaymentToggles = () => {
    setPaymentError("");
    setPaymentSaved(false);
    startPaymentTransition(async () => {
      const res = await updatePaymentToggles(codEnabled, onlinePaymentEnabled);
      if (res.error) {
        setPaymentError(res.error);
      } else {
        setPaymentSaved(true);
        setTimeout(() => setPaymentSaved(false), 3000);
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <Globe className="w-6 h-6 text-gold" />
          Site Contact & Social Info
        </h1>
        <p className="text-ink/50 text-sm mt-1 font-medium">
          These values appear in the Footer and Contact page. Changes take effect immediately.
        </p>
      </div>

      {/* Contact & Social Fields */}
      <div className="bg-white border border-cream-line rounded-2xl p-6 space-y-5">
        {settings.filter((s) => CONTACT_KEYS.includes(s.key)).map((setting) => {
          const Icon = SETTING_ICONS[setting.key] || Globe;
          return (
            <div key={setting.key}>
              <label className="block text-xs font-semibold uppercase tracking-widest text-gold mb-2">
                {setting.label || setting.key}
              </label>
              <div className="relative">
                <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/30" />
                <input
                  type={setting.key === "email" ? "email" : "text"}
                  value={setting.value}
                  onChange={(e) => handleChange(setting.key, e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-cream border border-cream-line text-ink text-sm focus:outline-none focus:border-gold/60 transition-colors placeholder:text-ink/20 font-medium"
                  placeholder={`Enter ${setting.label || setting.key}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Company / GST Details */}
      <div className="bg-white border border-cream-line rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Building2 className="w-5 h-5 text-gold" />
            Company / GST Details
          </h2>
          <p className="text-ink/50 text-xs mt-1 font-medium">
            Shown in the website Footer for legal &amp; compliance purposes.
          </p>
        </div>

        {settings.filter((s) => !CONTACT_KEYS.includes(s.key)).map((setting) => {
          const Icon = SETTING_ICONS[setting.key] || Globe;
          return (
            <div key={setting.key}>
              <label className="block text-xs font-semibold uppercase tracking-widest text-gold mb-2">
                {setting.label || setting.key}
              </label>
              <div className="relative">
                <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/30" />
                <input
                  type="text"
                  value={setting.value}
                  onChange={(e) => handleChange(setting.key, e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-cream border border-cream-line text-ink text-sm focus:outline-none focus:border-gold/60 transition-colors placeholder:text-ink/20 font-medium"
                  placeholder={`Enter ${setting.label || setting.key}`}
                />
              </div>
            </div>
          );
        })}

        {error && (
          <p className="text-sm text-red-400 font-medium">{error}</p>
        )}

        {saved && (
          <div className="flex items-center gap-2 text-green-400 text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Settings saved successfully!
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={pending}
          className="w-full sm:w-auto flex items-center gap-2 bg-gold hover:bg-gold-light text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-[0_4px_15px_rgba(255,94,132,0.25)] hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {pending ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Payment Method Toggles */}
      <div className="bg-white border border-cream-line rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gold" />
            Checkout Payment Methods
          </h2>
          <p className="text-ink/50 text-xs mt-1 font-medium">
            Enable or disable payment options shown to customers at checkout. At least one must be active.
          </p>
        </div>

        {/* COD Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-stone-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">Cash on Delivery (COD)</p>
              <p className="text-xs text-ink/50 mt-0.5">Customer pays at doorstep when order is delivered.</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={codEnabled}
              onChange={(e) => setCodEnabled(e.target.checked)}
              disabled={paymentPending}
            />
            <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
          </label>
        </div>

        {/* Online Payment Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-stone-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">Online Payment</p>
              <p className="text-xs text-ink/50 mt-0.5">UPI, Cards, Netbanking — secure digital payments.</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={onlinePaymentEnabled}
              onChange={(e) => setOnlinePaymentEnabled(e.target.checked)}
              disabled={paymentPending}
            />
            <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
          </label>
        </div>

        {!codEnabled && !onlinePaymentEnabled && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
            ⚠️ Warning: At least one payment method must be enabled. Customers won't be able to checkout if both are disabled.
          </div>
        )}

        {paymentError && (
          <p className="text-sm text-red-400 font-medium">{paymentError}</p>
        )}

        {paymentSaved && (
          <div className="flex items-center gap-2 text-green-400 text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Payment settings saved!
          </div>
        )}

        <button
          onClick={handleSavePaymentToggles}
          disabled={paymentPending}
          className="w-full sm:w-auto flex items-center gap-2 bg-gold hover:bg-gold-light text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-[0_4px_15px_rgba(255,94,132,0.25)] hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {paymentPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {paymentPending ? "Saving..." : "Save Payment Settings"}
        </button>
      </div>
    </div>
  );
}

