import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Contact from "@/components/Contact";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

export const metadata = {
  title: 'Contact Us | Unbox Society',
  description: 'Get in touch with Unbox Society for any queries, custom orders, or feedback.',
}

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="overflow-x-hidden bg-cream min-h-screen flex flex-col">
        <div className="flex-1">
          <Contact />
        </div>
        <Footer />
        <FloatingWhatsApp />
      </main>
    </>
  );
}
