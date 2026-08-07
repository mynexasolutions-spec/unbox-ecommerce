import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fredoka } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";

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
  title: "Unboxing Society | India's Most Loved Toy Store",
  description:
    "Unboxing Society brings cute, safe & premium quality toys for your little ones — soft toys, educational toys, building blocks, STEM kits, remote control cars and more. Shop online with pan-India delivery.",
  keywords: [
    "Unboxing Society",
    "toy store India",
    "kids toys online",
    "educational toys",
    "soft toys",
    "remote control toys",
  ],
  icons: {
    icon: '/logo-dark.webp',
    apple: '/logo-dark.webp',
  },
  openGraph: {
    title: "Unboxing Society | India's Most Loved Toy Store",
    description:
      "Cute, safe & premium quality toys for your little ones — shop soft toys, educational toys, building blocks and more.",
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
      <body className="font-body bg-cream text-ink antialiased">
        <ToastProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
