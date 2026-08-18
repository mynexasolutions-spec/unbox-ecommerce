import { PolicyPage } from "@/components/PolicyPage";
import { SITE } from "@/lib/data";
import { getSiteInfo } from "@/lib/getSiteInfo";

export const metadata = {
  title: 'Refund & Exchange Policy | Unbox Society',
}

export default async function RefundPolicy() {
  const siteInfo = await getSiteInfo();

  return (
    <PolicyPage
      eyebrow="Refunds & Exchanges"
      title="Refund & Exchange Policy"
      intro={`At ${SITE.name}, we want every unboxing to feel special. This policy explains when you can cancel, exchange, or ask us to make things right.`}
      sections={[
        {
          heading: "Cancellations (Before Dispatch)",
          content: (
            <p>
              You can cancel your order any time before it has been dispatched, for a full refund. Message us on WhatsApp or email with your order number and we&apos;ll process it right away. Once an order has been dispatched, it can no longer be cancelled — but you may still be eligible for an exchange under the terms below.
            </p>
          ),
        },
        {
          heading: "Exchanges, Not Refunds, After Delivery",
          content: (
            <>
              <p>
                We do not offer refunds once an order has been delivered. If something&apos;s wrong, we&apos;ll make it right with a free exchange — this applies to items that arrive damaged, defective, or different from what you ordered.
              </p>
              <p>
                Exchange requests must be raised <strong>within 7 days of delivery</strong>. Requests raised after this window unfortunately cannot be accepted.
              </p>
            </>
          ),
        },
        {
          heading: "Unboxing Video Required",
          content: (
            <p>
              For any damage, defect, or wrong-item claim, please share a continuous, unedited unboxing video that clearly shows the sealed parcel, the shipping label, and the box being opened. This is the fastest way for us to verify the issue and approve your exchange — claims without a valid unboxing video may not be accepted.
            </p>
          ),
        },
        {
          heading: "How Exchanges Work",
          content: (
            <p>
              Once you raise a request with your order number, reason, and unboxing video, our team reviews it and arranges a pickup where needed. After we receive and inspect the item, approved exchanges are shipped out within approximately 7–10 working days. Exchanges for damaged, defective, or wrong items are free of charge. If a re-delivery attempt fails because the address or contact details provided were incorrect, a ₹200 re-dispatch charge may apply.
            </p>
          ),
        },
        {
          heading: "Products With Batteries, LEDs & Motors",
          content: (
            <p>
              Some of our products — like our breathing plushies and glow lamps — include small motors, LEDs, or rechargeable batteries. These are covered against manufacturing defects if the product doesn&apos;t work on arrival. Normal wear such as gradual dimming, battery capacity reducing over time with regular use, or damage from misuse (drops, water, unauthorized repairs) is not covered.
            </p>
          ),
        },
        {
          heading: "Refunds for Prepaid Orders",
          content: (
            <p>
              If your prepaid order is cancelled before dispatch, you&apos;ll receive a 100% refund to your original payment method via Razorpay, processed within 5–7 business days. Once an order has shipped, refunds are not issued — only exchanges as described above.
            </p>
          ),
        },
        {
          heading: "Non-Exchangeable Items",
          content: (
            <p>
              Items purchased on clearance sale, and any product without its original packaging and tags intact, are not eligible for exchange unless they arrived damaged or defective.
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
              </a>{" "}
              — we&apos;re here to help.
            </p>
          ),
        },
      ]}
    />
  );
}
