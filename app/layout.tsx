import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fredoka } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";
import MetaPixel from "@/components/MetaPixel";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--fredoka",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Unbox Society | Fun Finds. Giftable Surprises.",
  description:
    "Unbox Society is a discovery and gifting store for fun, quirky finds — desk toys, plushies, gadgets and gifts that make life a little more fun. Shop online with pan-India delivery.",
  keywords: [
    "Unbox Society",
    "fun finds",
    "giftable surprises",
    "gifts online India",
    "desk toys",
    "quirky gifts",
  ],
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: "Unbox Society | Fun Finds. Giftable Surprises.",
    description:
      "Weird. Wonderful. Impossible to scroll past. Discover fun finds, gifts & little things that make life more fun.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fredoka.variable}`}>
      <body className="font-body bg-cream text-ink antialiased overflow-x-hidden">
        <MetaPixel />
        <ToastProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
