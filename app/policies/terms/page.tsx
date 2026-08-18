import { PolicyPage } from "@/components/PolicyPage";
import { SITE } from "@/lib/data";

export const metadata = {
  title: 'Terms & Conditions | Unbox Society',
}

export default function TermsConditions() {
  return (
    <PolicyPage
      eyebrow="Terms of Use"
      title="Terms & Conditions"
      intro={`Welcome to ${SITE.name}. By accessing or using our website, you agree to be bound by these Terms and Conditions and our Privacy Policy.`}
      sections={[
        {
          heading: "Online Store Terms",
          content: (
            <p>
              By agreeing to these Terms of Service, you represent that you are at least the age of majority in your state or province of residence. You may not use our products for any illegal or unauthorized purpose.
            </p>
          ),
        },
        {
          heading: "Products or Services",
          content: (
            <p>
              Certain products or services may be available exclusively online through the website. These products or services may have limited quantities and are subject to return or exchange only according to our Refund &amp; Exchange Policy. We have made every effort to display as accurately as possible the colors and images of our products.
            </p>
          ),
        },
        {
          heading: "Accuracy of Billing and Account Information",
          content: (
            <p>
              We reserve the right to refuse any order you place with us. We may, in our sole discretion, limit or cancel quantities purchased per person, per household or per order.
            </p>
          ),
        },
        {
          heading: "Payment Terms",
          content: (
            <p>
              We use a trusted third-party payment gateway to process payments securely. By making a purchase, you agree to our payment partner&apos;s terms of service regarding payment processing. Prices for our products are subject to change without notice.
            </p>
          ),
        },
      ]}
    />
  );
}
