import { PolicyPage } from "@/components/PolicyPage";
import { SITE } from "@/lib/data";
import { getSiteInfo } from "@/lib/getSiteInfo";

export const metadata = {
  title: 'Privacy Policy | Unbox Society',
}

export default async function PrivacyPolicy() {
  const siteInfo = await getSiteInfo();

  return (
    <PolicyPage
      eyebrow="Your Privacy"
      title="Privacy Policy"
      intro={`${SITE.name} ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by ${SITE.name}.`}
      sections={[
        {
          heading: "Information We Collect",
          content: (
            <>
              <p>
                When you visit our website, we collect certain information about your device, your interaction with the site, and information necessary to process your purchases. We may also collect additional information if you contact us for customer support.
              </p>
              <ul>
                <li><strong>Device information:</strong> version of web browser, IP address, time zone, cookie information.</li>
                <li><strong>Order information:</strong> name, billing address, shipping address, payment information, email address, and phone number.</li>
              </ul>
            </>
          ),
        },
        {
          heading: "How We Use Your Information",
          content: (
            <p>
              We use the order information that we collect generally to fulfill any orders placed through the site (including processing your payment information, arranging for shipping, and providing you with invoices and/or order confirmations).
            </p>
          ),
        },
        {
          heading: "Sharing Your Personal Information",
          content: (
            <p>
              We share your Personal Information with service providers to help us provide our services and fulfill our contracts with you, as described above. For example, we use a trusted third-party payment gateway for secure payment processing.
            </p>
          ),
        },
        {
          heading: "Contact Us",
          content: (
            <p>
              For more information about our privacy practices, if you have questions, or if you would like to make a complaint, please contact us at{" "}
              <a href={`mailto:${siteInfo.email}`}>{siteInfo.email}</a> or WhatsApp us at{" "}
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
