export const site = {
  name: "Royal Stitch",
  tagline: "Perfect Fit. Timeless Style.",
  city: "Amritsar",
  region: "Punjab, India",
  phoneDisplay: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsappNumber: "919876543210",
  email: "hello@royalstitch.in",
  instagram: "https://instagram.com/royalstitch.amritsar",
  instagramHandle: "@royalstitch.amritsar",
  mapsQuery: "Model Town, Amritsar, Punjab, India",
  mapsEmbed:
    "https://www.google.com/maps?q=Model+Town,+Amritsar,+Punjab,+India&output=embed",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Model+Town%2C+Amritsar%2C+Punjab%2C+India",
  address: {
    line1: "Model Town Extension",
    line2: "Amritsar, Punjab 143001",
  },
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Why Us", href: "#why-us" },
  { label: "Gallery", href: "#gallery" },
  { label: "Reviews", href: "#reviews" },
  { label: "Visit", href: "#visit" },
] as const;

export type Service = {
  slug: string;
  title: string;
  blurb: string;
  image: string;
  imageAlt: string;
  points: string[];
};

export const services: Service[] = [
  {
    slug: "custom-suits",
    title: "Custom Suits",
    blurb:
      "A pattern drafted for you alone — from a single button to a full canvas build.",
    image: "/images/svc-custom.jpg",
    imageAlt: "Blue check three-piece suit on a mannequin",
    points: ["Half-canvas construction", "Personal pattern kept on file"],
  },
  {
    slug: "shirt-stitching",
    title: "Shirt Stitching",
    blurb:
      "Crisp collars, considered cuffs, and a fit that holds its shape all day.",
    image: "/images/svc-shirts.jpg",
    imageAlt: "Folded dress shirts in neutral tones",
    points: ["Single-needle stitching", "Reinforced buttons & buttonholes"],
  },
  {
    slug: "bridal-wear",
    title: "Bridal Wear",
    blurb:
      "Lehengas, sherwanis and blouses finished with the care an occasion deserves.",
    image: "/images/svc-bridal.jpg",
    imageAlt: "Bride and groom walking together",
    points: ["Trial fittings included", "On-site draping support"],
  },
  {
    slug: "alterations",
    title: "Alterations",
    blurb:
      "Bring the garment you love. We reshape it until it sits the way it should.",
    image: "/images/svc-alterations.jpg",
    imageAlt: "Tailoring tools — shears, hammer and pincushion",
    points: ["Sleeve, waist & hem work", "Same-week turnaround available"],
  },
  {
    slug: "traditional-punjabi-wear",
    title: "Traditional Punjabi Wear",
    blurb:
      "Kurtas, bandis and churidar sets with Punjabi detailing done properly.",
    image: "/images/svc-traditional.jpg",
    imageAlt: "Woman wearing a richly embroidered sari",
    points: ["Hand-work accents", "Seasonal fabrics sourced locally"],
  },
];

export type Reason = {
  title: string;
  body: string;
};

export const reasons: Reason[] = [
  {
    title: "Custom fitting",
    body: "Every order begins with a fitting on your body, then a second one before delivery. Your measurements become a pattern we keep on file for next time.",
  },
  {
    title: "Premium fabrics",
    body: "Italian and Indian mills — wool, silk, linen and cotton blends chosen for how they wear, not just how they look on the shelf.",
  },
  {
    title: "Experienced tailoring",
    body: "Two decades of cutting and finishing in Amritsar, with the same bench of cutters and finishers working on each garment.",
  },
  {
    title: "On-time delivery",
    body: "Dates are agreed at the first fitting and met. We tell you early if anything changes, so a wedding date is never a surprise.",
  },
];

export type Review = {
  name: string;
  detail: string;
  quote: string;
  service: string;
};

export const reviews: Review[] = [
  {
    name: "Harpreet S.",
    detail: "Bespoke suit · Model Town",
    service: "Custom Suits",
    quote:
      "Two suits, both finished early. The shoulder line sits exactly where it should and I have not had a single alteration since.",
  },
  {
    name: "Ananya R.",
    detail: "Bridal lehenga · Civil Lines",
    service: "Bridal Wear",
    quote:
      "Three trials, endless patience on my part, and a lehenga that looked better than the reference photos. Worth every visit.",
  },
  {
    name: "Rohan M.",
    detail: "Kurta & alterations · B-Road",
    service: "Traditional Punjabi Wear",
    quote:
      "They reshaped an inherited sherwani that no tailor had got right before. The churidar and kurta are the best I own.",
  },
];

export type GalleryItem = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const galleryItems: GalleryItem[] = [
  { src: "/images/gal-jacket.jpg", alt: "Man in a sharply tailored black suit", width: 1800, height: 2700 },
  { src: "/images/gal-man-adjusting.jpg", alt: "Tailor adjusting a jacket sleeve", width: 1600, height: 2399 },
  { src: "/images/gal-bride.jpg", alt: "Bride adjusting her dress straps", width: 1600, height: 2397 },
  { src: "/images/gal-white-rack.jpg", alt: "Neutral garments hanging on a rail", width: 1600, height: 1067 },
  { src: "/images/gal-shop.jpg", alt: "Rails of finished garments in the atelier", width: 1600, height: 1067 },
  { src: "/images/gal-jutti.jpg", alt: "Embroidered Punjabi jutti footwear", width: 1600, height: 2844 },
  { src: "/images/gal-shirt-hang.jpg", alt: "White shirt on a wooden hanger", width: 1600, height: 2400 },
  { src: "/images/gal-fabric.jpg", alt: "Stacks of folded fabric in colour", width: 1600, height: 2844 },
  { src: "/images/gal-ring.jpg", alt: "Bridal ring resting on dark fabric", width: 1600, height: 1067 },
  { src: "/images/gal-neutral-rack.jpg", alt: "Garments in cream and camel tones", width: 1600, height: 1200 },
  { src: "/images/gal-buttoning.jpg", alt: "Man buttoning a navy suit jacket", width: 1600, height: 1067 },
];

export type OpeningHour = {
  day: string;
  hours: string;
};

export const openingHours: OpeningHour[] = [
  { day: "Monday — Friday", hours: "10:00 AM – 8:00 PM" },
  { day: "Saturday", hours: "10:00 AM – 8:00 PM" },
  { day: "Sunday", hours: "11:00 AM – 5:00 PM" },
  { day: "Wedding season", hours: "Open 7 days, extended hours" },
];
