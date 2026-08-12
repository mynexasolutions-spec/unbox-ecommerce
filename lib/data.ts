export const SITE = {
  name: "Unbox Society",
  tagline: "Fun Finds. Giftable Surprises.",
  email: "Unboxsociety2026@gmail.com",
  phone: "+91 87964 59447",
  phoneHref: "+918796459447",
  whatsapp: "918796459447",
  whatsappMessage: "Hi Unbox Society! I'd like to know more about your products.",
  city: "Delhi NCR, India",
};

export type Category = {
  id: string;
  name: string;
  description: string;
  image: string;
  count: string;
};

export const categories: Category[] = [
  {
    id: "soft-toys",
    name: "Soft Toys",
    description: "Huggable teddy bears, bunnies and plushies for every little one",
    image: "/3.webp",
    count: "32 toys",
  },
  {
    id: "educational-toys",
    name: "Educational Toys",
    description: "Fun learning kits that build curiosity and early skills",
    image: "/4.webp",
    count: "27 toys",
  },
  {
    id: "building-blocks",
    name: "Building Blocks",
    description: "Stackable blocks and construction sets to spark imagination",
    image: "/5.webp",
    count: "18 toys",
  },
  {
    id: "stem-toys",
    name: "STEM Toys",
    description: "Hands-on science, tech and engineering kits for curious minds",
    image: "/6.webp",
    count: "14 toys",
  },
];

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  badge?: string;
  rating: number;
};

export const products: Product[] = [
  {
    id: "p1",
    name: "Breathing Teddy Bear",
    category: "Soft Toys",
    price: 999,
    oldPrice: 1699,
    image: "/3.webp",
    badge: "Best Seller",
    rating: 4.8,
  },
  {
    id: "p2",
    name: "Remote Control Car",
    category: "Remote Control",
    price: 899,
    oldPrice: 1399,
    image: "/7.webp",
    badge: "25% OFF",
    rating: 4.7,
  },
  {
    id: "p3",
    name: "Dancing Bunny",
    category: "Soft Toys",
    price: 799,
    oldPrice: 1299,
    image: "/12.webp",
    badge: "Best Seller",
    rating: 4.8,
  },
  {
    id: "p4",
    name: "Talking Doll",
    category: "Pretend Play",
    price: 699,
    oldPrice: 999,
    image: "/13.webp",
    badge: "30% OFF",
    rating: 4.7,
  },
  {
    id: "p5",
    name: "Rainbow Stacking Toy",
    category: "Educational Toys",
    price: 599,
    oldPrice: 799,
    image: "/15.webp",
    badge: "25% OFF",
    rating: 4.9,
  },
];

export type Testimonial = {
  name: string;
  city: string;
  quote: string;
  initials: string;
};

export const testimonials: Testimonial[] = [
  {
    name: "Priya Sharma",
    city: "Delhi",
    quote:
      "The breathing teddy is absolutely amazing! My daughter loves it so much. Great quality and safe material.",
    initials: "PS",
  },
  {
    name: "Rahul Verma",
    city: "Noida",
    quote:
      "The RC car is very fast and durable. My son plays with it all day — worth every penny!",
    initials: "RV",
  },
  {
    name: "Neha Singh",
    city: "Gurugram",
    quote:
      "Amazing quality toys at the best prices. Fast delivery and good packaging. Highly recommended!",
    initials: "NS",
  },
  {
    name: "Amit Patel",
    city: "Faridabad",
    quote:
      "Finally found a store with 100% safe and premium quality toys for kids. Very happy with every order.",
    initials: "AP",
  },
];

export const lookbook = [
  "/lookbook-1.jpg",
  "/lookbook-2.jpg",
  "/lookbook-3.jpg",
  "/lookbook-4.jpg",
  "/lookbook-5.jpg",
  "/lookbook-6.jpg",
];

export const usps = [
  {
    title: "100% Child Safe",
    description: "Every toy is tested for non-toxic, BPA-free materials that are gentle and safe for little hands.",
  },
  {
    title: "Premium Quality",
    description: "Durable, long-lasting builds so your little one's favourite toy stays a favourite for years.",
  },
  {
    title: "Fun & Educational",
    description: "Toys designed to spark imagination while quietly building real skills, one play session at a time.",
  },
  {
    title: "Pan-India Shipping",
    description: "Dispatched fast from our warehouse with tracked delivery across India, plus easy hassle-free returns.",
  },
];

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
