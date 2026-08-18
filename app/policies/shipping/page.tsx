import { PolicyPage } from "@/components/PolicyPage";
import { SITE } from "@/lib/data";
import { getSiteInfo } from "@/lib/getSiteInfo";
import { getShippingSettings } from "@/actions/admin/shipping";

export const metadata = {
  title: 'Shipping & Delivery Policy | Unbox Society',
}

export default async function ShippingPolicy() {
  const [siteInfo, shipping] = await Promise.all([getSiteInfo(), getShippingSettings()]);
  const flatRate = Number(shipping.flat_rate ?? 99);
  const freeThreshold = Number(shipping.free_threshold ?? 1999);
  const codCharge = Number(shipping.cod_charge ?? 50);
  const onlineDiscount = Number(shipping.online_discount ?? 0);

  return (
    <PolicyPage
      eyebrow="Shipping & Delivery"
      title="Shipping & Delivery Policy"
      intro={`Thank you for shopping with ${SITE.name}. Here's everything you need to know about how we get your order to you.`}
      sections={[
        {
          heading: "Order Processing",
          content: (
            <p>
              All orders are processed and dispatched within 1–2 business days after your payment is confirmed (or after order confirmation for Cash on Delivery). Orders placed on weekends or public holidays are processed the next business day. During high-demand periods, processing may take slightly longer.
            </p>
          ),
        },
        {
          heading: "Delivery Timelines",
          content: (
            <>
              <p>We ship Pan-India from {SITE.city}.</p>
              <ul>
                <li><strong>Metro cities:</strong> 2–5 business days after dispatch.</li>
                <li><strong>Standard cities &amp; towns:</strong> 3–7 business days after dispatch.</li>
                <li><strong>Remote locations:</strong> 5–10 business days after dispatch.</li>
              </ul>
              <p>
                These timelines are estimates and may vary due to courier delays, weather, public holidays, or other circumstances outside our control.
              </p>
            </>
          ),
        },
        {
          heading: "Shipping Charges",
          content: (
            <p>
              We offer free shipping on all orders above ₹{freeThreshold.toLocaleString('en-IN')}. Orders below this amount are charged a flat shipping fee of ₹{flatRate}.
              {codCharge > 0 && ` An additional COD (Cash on Delivery) charge of ₹${codCharge} applies if you choose to pay on delivery.`}
              {onlineDiscount > 0 && ` Pay online and get ₹${onlineDiscount} off your order — shown automatically at checkout.`}
            </p>
          ),
        },
        {
          heading: "Order Tracking",
          content: (
            <p>
              Once your order ships, you&apos;ll receive a tracking link via email and WhatsApp. Please allow up to 24 hours for tracking information to update after dispatch.
            </p>
          ),
        },
        {
          heading: "Incorrect Shipping Information",
          content: (
            <p>
              Please make sure your shipping address and contact number are accurate when placing your order. We aren&apos;t responsible for delivery delays or failures caused by incomplete or incorrect address details — a re-dispatch charge may apply if a package is returned for this reason.
            </p>
          ),
        },
        {
          heading: "Damaged or Missing Items",
          content: (
            <p>
              If your order arrives damaged or something&apos;s missing, please let us know within 48 hours of delivery with your order number, photos, and (if possible) your unboxing video — see our <a href="/policies/refund">Refund &amp; Exchange Policy</a> for details.
            </p>
          ),
        },
        {
          heading: "Need Help?",
          content: (
            <p>
              Reach out any time at <a href={`mailto:${siteInfo.email}`}>{siteInfo.email}</a> or WhatsApp us at{" "}
              <a href={`https://wa.me/${siteInfo.whatsapp}`} target="_blank" rel="noopener noreferrer">
                {siteInfo.phone}
              </a>.
            </p>
          ),
        },
      ]}
    />
  );
}
