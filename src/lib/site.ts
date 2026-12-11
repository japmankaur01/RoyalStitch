export const site = {
  name: "Maison Lumière",
  legalName: "Maison Lumière Salon & Spa",
  tagline: "Luxury Hair, Skin & Spa Rituals",
  city: "Mumbai",
  region: "Maharashtra, India",
  phoneDisplay: "+91 98200 41120",
  phoneHref: "tel:+919820041120",
  whatsappNumber: "919820041120",
  email: "hello@maisonlumiere.in",
  instagram: "https://instagram.com/maisonlumiere.mumbai",
  instagramHandle: "@maisonlumiere.mumbai",
  mapsQuery: "Bandra West, Mumbai, Maharashtra, India",
  mapsEmbed:
    "https://www.google.com/maps?q=Bandra+West,+Mumbai,+Maharashtra,+India&output=embed",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Bandra+West%2C+Mumbai%2C+Maharashtra%2C+India",
  address: {
    line1: "14 Turner Road, Pali Naka",
    line2: "Bandra West, Mumbai 400050",
  },
  currency: "INR",
  locale: "en-IN",
  landmarks: [
    { name: "Pali Naka Metro Station", distance: "3 min walk" },
    { name: "Linking Road Shopping Mile", distance: "6 min drive" },
    { name: "Palladium Phoenix", distance: "9 min drive" },
    { name: "Domestic Airport", distance: "28 min drive" },
  ],
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { label: "Services", href: "/services" },
  { label: "Stylists", href: "/stylists" },
  { label: "Packages", href: "/packages" },
  { label: "Location", href: "/location" },
] as const;

export const footerLinks = [
  {
    title: "Treatments",
    links: [
      { label: "Hair", href: "/services?category=hair" },
      { label: "Skin", href: "/services?category=skin" },
      { label: "Makeup", href: "/services?category=makeup" },
      { label: "Nails", href: "/services?category=nails" },
      { label: "Spa", href: "/services?category=spa" },
      { label: "Bridal", href: "/services?category=bridal" },
    ],
  },
  {
    title: "Salon",
    links: [
      { label: "Our Stylists", href: "/stylists" },
      { label: "Packages & Offers", href: "/packages" },
      { label: "Visit Us", href: "/location" },
      { label: "Loyalty Programme", href: "/account" },
    ],
  },
  {
    title: "Book & Account",
    links: [
      { label: "Book an Appointment", href: "/book" },
      { label: "Sign In", href: "/auth/sign-in" },
      {label: "My Appointments", href: "/account" },
      { label: "Admin Dashboard", href: "/admin" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "Instagram", href: site.instagram },
      {
        label: "WhatsApp",
        href: whatsappLink(
          "Hello Maison Lumière, I would like to book an appointment.",
        ),
      },
      { label: "Call Us", href: site.phoneHref },
      { label: "Email", href: `mailto:${site.email}` },
    ],
  },
] as const;
