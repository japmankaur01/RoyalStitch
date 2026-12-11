import "dotenv/config";
import { db } from "./index";
import {
  coupon,
  holiday,
  openingHours,
  packageItem,
  promoBanner,
  review,
  service,
  stylist,
  stylistService,
} from "./schema";
import { images, stylistImages } from "@/lib/images";

const services = [
  {
    slug: "signature-cut-finish",
    name: "Signature Cut & Finish",
    category: "hair" as const,
    description:
      "A consultation-led cut, precision finish and a styling ritual tailored to your hair texture and daily routine.",
    longDescription:
      "Every cut begins with a 10-minute consultation on density, growth pattern and how you wear your hair. We cleanse with a ritual scalp massage, cut to the shape your hair naturally takes, then finish with a heat-protection spray and a blow-dry styled to your texture — smooth, textured or coily.",
    price: 280000,
    durationMinutes: 60,
    depositPercent: 25,
    image: images.hair,
    featured: true,
    bestSeller: true,
  },
  {
    slug: "balayage-gloss",
    name: "Balayage & Gloss",
    category: "hair" as const,
    description:
      "Hand-painted lightness with a bespoke toner, finished with a bond-repair gloss for mirror shine.",
    longDescription:
      "Freehand balayage placed to suit your growth pattern, then a custom gloss mixed from your chosen shade. A bond-repair step restores elasticity and colour longevity. Includes a sulphate-free wash, massage and finish.",
    price: 950000,
    durationMinutes: 180,
    depositPercent: 30,
    image: images.gallery[1],
    featured: true,
    bestSeller: true,
  },
  {
    slug: "smoothing-keratin",
    name: "Keratin Smoothing Ritual",
    category: "hair" as const,
    description:
      "Frizz control and shine that lasts, with a treatment tailored to your hair porosity.",
    longDescription:
      "A formaldehyde-free smoothing system that reduces frizz, softens curl and cuts styling time. Includes clarifying wash, protein pre-treatment and a sealing mask. Maintenance trim recommended every 8–10 weeks.",
    price: 720000,
    durationMinutes: 150,
    depositPercent: 30,
    image: images.gallery[3],
    featured: false,
    bestSeller: false,
  },
  {
    slug: "hydrafacial-platinum",
    name: "HydraFacial Platinum",
    category: "skin" as const,
    description:
      "Deep cleanse, gentle acid peel and antioxidant infusion for an immediate, visible lift.",
    longDescription:
      "A seven-step facial combining lymphatic drainage, vortex cleansing, glycolic peel and antioxidant serum. Pores are clarified and hydration is locked in with a peptide mask. Ideal as a monthly maintenance ritual.",
    price: 480000,
    durationMinutes: 75,
    depositPercent: 30,
    image: images.skin,
    featured: true,
    bestSeller: true,
  },
  {
    slug: "sculpting-facial",
    name: "Sculpting & Lift Facial",
    category: "skin" as const,
    description:
      "A lifting massage with microcurrent, designed to define the jawline and cheekbones.",
    longDescription:
      "Microcurrent sculpting along the jaw and cheek line, layered with a cooling gua sha pass and firming peptides. Includes a neck and décolletage massage. A course of four sessions gives the most visible lift.",
    price: 560000,
    durationMinutes: 60,
    depositPercent: 30,
    image: images.gallery[4],
    featured: false,
    bestSeller: false,
  },
  {
    slug: "event-makeup",
    name: "Signature Event Makeup",
    category: "makeup" as const,
    description:
      "A luminous, camera-ready finish built around your features, lasting through the evening.",
    longDescription:
      "Skin prep, colour correction, sculpting with cream and powder, and a finish that photographs beautifully. Includes lash application and a lip stain chosen with you. Patch test advised 48 hours prior.",
    price: 450000,
    durationMinutes: 90,
    depositPercent: 30,
    image: images.makeup,
    featured: true,
    bestSeller: true,
  },
  {
    slug: "bridal-makeup-trial",
    name: "Bridal Makeup & Trial",
    category: "makeup" as const,
    description:
      "A full trial plus your wedding-day application, with skin prep and a long-wear base.",
    longDescription:
      "Your trial includes skin analysis, veil and jewellery trials, photography of each look and written notes for the artist. On the day we arrive early for a calm, uninterrupted application.",
    price: 1650000,
    durationMinutes: 150,
    depositPercent: 40,
    image: images.bridal,
    featured: true,
    bestSeller: false,
  },
  {
    slug: "gel-manicure",
    name: "Gel Manicure",
    category: "nails" as const,
    description:
      "Shaped, cuticle work and a mirror-smooth gel colour finished with cuticle oil.",
    longDescription:
      "Dry preparation with a gentle soak, precise cuticle work, shaping, a thin bond of gel and a colour finish. Finished with a massage and cuticle oil. Removal available on request.",
    price: 220000,
    durationMinutes: 60,
    depositPercent: 25,
    image: images.nails,
    featured: false,
    bestSeller: true,
  },
  {
    slug: "signature-spa",
    name: "Signature Spa Journey",
    category: "spa" as const,
    description:
      "Ninety minutes of warm oil, deep tissue work and a scalp ritual in our private suite.",
    longDescription:
      "Aromatherapy oils chosen for your preference, a full-body warm oil application, focused deep tissue work on areas of tension, and a head and scalp massage with warm towels. Includes herbal tea and a light seasonal plate.",
    price: 640000,
    durationMinutes: 90,
    depositPercent: 30,
    image: images.spa,
    featured: true,
    bestSeller: true,
  },
  {
    slug: "couples-retreat",
    name: "Couples Retreat",
    category: "spa" as const,
    description:
      "A private suite for two — side-by-side aromatherapy massage with a candlelit dinner.",
    longDescription:
      "Reserved private suite, two 60-minute aromatherapy massages performed in tandem, a rose petal soak for two, and a candle-lit three-course dinner on the terrace. Friday and Saturday evenings only.",
    price: 1800000,
    durationMinutes: 180,
    depositPercent: 40,
    image: images.gallery[5],
    featured: true,
    bestSeller: false,
  },
  {
    slug: "deep-conditioning-ritual",
    name: "Deep Conditioning Ritual",
    category: "hair" as const,
    description:
      "A 45-minute repair treatment with steam and scalp pressure point work.",
    longDescription:
      "Clarifying cleanse, bond-building mask under a steam hood, scalp massage, and a finish designed for your texture. Ideal before colour, after summer, or as a monthly reset.",
    price: 180000,
    durationMinutes: 45,
    depositPercent: 25,
    image: images.products,
    featured: false,
    bestSeller: false,
  },
  {
    slug: "brow-lamination-tint",
    name: "Brow Lamination & Tint",
    category: "skin" as const,
    description:
      "Brushed, lifted brows with a precise tint that suits your hair tone.",
    longDescription:
      "Lamination lifts and sets the brow hair for a full, brushed finish, followed by a tint to soften and define. Includes an express tint and shape. Results last four to six weeks.",
    price: 165000,
    durationMinutes: 45,
    depositPercent: 25,
    image: images.hands,
    featured: false,
    bestSeller: false,
  },
];

const packages = [
  {
    slug: "the-lumiere-signature",
    name: "The Lumière Signature",
    description:
      "Our most requested ritual — cut, gloss, facial and manicure across a single unhurried afternoon.",
    longDescription:
      "A complete reset designed around one visit: a signature cut and finish, a HydraFacial, a gel manicure and a deep conditioning ritual, with a seasonal refreshment served in the private lounge.",
    price: 1450000,
    durationMinutes: 300,
    depositPercent: 30,
    image: images.about,
    items: [
      "signature-cut-finish",
      "hydrafacial-platinum",
      "gel-manicure",
      "deep-conditioning-ritual",
    ],
  },
  {
    slug: "bridal-atelier",
    name: "Bridal Atelier",
    description:
      "A six-appointment bridal programme from trial to final week, reserved for the bride.",
    longDescription:
      "Six appointments spread over your final eight weeks: two facials, a conditioning and colour programme, a bridal makeup trial, a manicure and a pre-wedding signature facial the week before.",
    price: 3800000,
    durationMinutes: 420,
    depositPercent: 40,
    image: images.bridal,
    items: [
      "hydrafacial-platinum",
      "sculpting-facial",
      "deep-conditioning-ritual",
      "bridal-makeup-trial",
      "gel-manicure",
    ],
  },
  {
    slug: "gentlemans-grooming",
    name: "Gentleman's Grooming",
    description:
      "A grooming package for the modern groom — cut, beard sculpt, facial and manicure.",
    longDescription:
      "Scissor or clipper cut, beard shaping with hot towel, a deep-cleansing facial and a clean manicure, finished with a styling product of your choice.",
    price: 720000,
    durationMinutes: 150,
    depositPercent: 30,
    image: images.salon2,
    items: ["signature-cut-finish", "sculpting-facial", "gel-manicure"],
  },
];

const stylists = [
  {
    slug: "aarav-mehta",
    name: "Aarav Mehta",
    title: "Creative Director & Colour Specialist",
    bio: "Fifteen years behind the chair and three years of colour development in Milan. Aarav is known for dimension work that grows out beautifully, and for training every stylist who joins the floor below him.",
    specialties: ["Balayage", "Colour correction", "Precision cutting"],
    experienceYears: 15,
    rating: 4.9,
    reviewCount: 312,
  },
  {
    slug: "meher-kapoor",
    name: "Meher Kapoor",
    title: "Senior Skin Therapist",
    bio: "Meher holds advanced qualifications in clinical aesthetics and works closely with dermatologists on post-procedure recovery. She builds every facial around the barrier, not a one-size ritual.",
    specialties: ["HydraFacial", "Sculpting facials", "Sensitive skin"],
    experienceYears: 11,
    rating: 4.9,
    reviewCount: 268,
  },
  {
    slug: "zoya-rahman",
    name: "Zoya Rahman",
    title: "Lead Makeup Artist",
    bio: "A celebrity artist with a decade of campaign, bridal and editorial work. Zoya is known for skin-first makeup that photographs well in daylight and holds through a long celebration.",
    specialties: ["Bridal makeup", "Editorial", "Airbrush"],
    experienceYears: 12,
    rating: 4.8,
    reviewCount: 194,
  },
  {
    slug: "kabir-nair",
    name: "Kabir Nair",
    title: "Senior Stylist & Texture Specialist",
    bio: "Kabir specialises in working with curl, coil and fine hair. He trains on the Sri Lankan curl method and is the person clients ask for by name when their hair refuses to behave.",
    specialties: ["Curly & coily hair", "Cutting", "Texture care"],
    experienceYears: 9,
    rating: 4.8,
    reviewCount: 176,
  },
  {
    slug: "anya-dsouza",
    name: "Anya D'Souza",
    title: "Nail Artist & Detail Specialist",
    bio: "Anya's nail work is architectural and clean. She trained in gel systems in Dubai and is the studio's reference for structured extensions, French work and hand-painted detail.",
    specialties: ["Structured nails", "Nail art", "Natural nail care"],
    experienceYears: 7,
    rating: 4.7,
    reviewCount: 141,
  },
  {
    slug: "devika-rao",
    name: "Devika Rao",
    title: "Spa Therapist & Wellness Lead",
    bio: "Devika combines deep tissue work with Ayurvedic oils and sound-based relaxation. Her aromatherapy blends are formulated for the studio and blended to your preference on the day.",
    specialties: ["Deep tissue", "Aromatherapy", "Scalp therapy"],
    experienceYears: 10,
    rating: 4.9,
    reviewCount: 203,
  },
];

const stylistSlugMap: Record<string, string[]> = {
  "aarav-mehta": [
    "signature-cut-finish",
    "balayage-gloss",
    "smoothing-keratin",
    "deep-conditioning-ritual",
    "gentlemans-grooming",
  ],
  "meher-kapoor": [
    "hydrafacial-platinum",
    "sculpting-facial",
    "brow-lamination-tint",
    "the-lumiere-signature",
  ],
  "zoya-rahman": ["event-makeup", "bridal-makeup-trial", "the-lumiere-signature"],
  "kabir-nair": [
    "signature-cut-finish",
    "smoothing-keratin",
    "deep-conditioning-ritual",
    "gentlemans-grooming",
  ],
  "anya-dsouza": ["gel-manicure", "the-lumiere-signature", "bridal-atelier"],
  "devika-rao": [
    "signature-spa",
    "couples-retreat",
    "hydrafacial-platinum",
    "bridal-atelier",
  ],
};

async function main() {
  console.log("Seeding salon catalogue…");

  await db.delete(packageItem);
  await db.delete(stylistService);
  await db.delete(service);
  await db.delete(stylist);
  await db.delete(review);
  await db.delete(coupon);
  await db.delete(promoBanner);
  await db.delete(holiday);
  await db.delete(openingHours);

  const insertedServices = await db
    .insert(service)
    .values(services.map((s) => ({ ...s, active: true })))
    .returning();
  const insertedPackages = await db
    .insert(service)
    .values(
      packages.map((p) => ({
        ...p,
        category: "spa" as const,
        isPackage: true,
        featured: true,
        active: true,
      })),
    )
    .returning();

  const bySlug = new Map(insertedServices.map((s) => [s.slug, s]));
  const packageBySlug = new Map(insertedPackages.map((s) => [s.slug, s]));

  for (const pkg of packages) {
    const pkgRow = packageBySlug.get(pkg.slug);
    if (!pkgRow) continue;
    const rows = pkg.items
      .map((slug) => {
        const svc = bySlug.get(slug);
        return svc ? { packageId: pkgRow.id, serviceId: svc.id, quantity: 1 } : null;
      })
      .filter((r): r is { packageId: string; serviceId: string; quantity: number } => r !== null);
    if (rows.length) await db.insert(packageItem).values(rows);
  }

  const insertedStylists = await db
    .insert(stylist)
    .values(
      stylists.map((s, i) => ({
        ...s,
        photo: stylistImages[i % stylistImages.length],
        active: true,
      })),
    )
    .returning();
  const stylistBySlug = new Map(insertedStylists.map((s) => [s.slug, s]));

  const links: { stylistId: string; serviceId: string }[] = [];
  for (const [slug, services] of Object.entries(stylistSlugMap)) {
    const st = stylistBySlug.get(slug);
    if (!st) continue;
    for (const serviceSlug of services) {
      const svc = bySlug.get(serviceSlug) ?? packageBySlug.get(serviceSlug);
      if (svc) links.push({ stylistId: st.id, serviceId: svc.id });
    }
  }
  if (links.length) await db.insert(stylistService).values(links);

  await db.insert(openingHours).values([
    { weekday: 0, openTime: "10:00", closeTime: "19:00", isClosed: false },
    { weekday: 1, openTime: "10:00", closeTime: "20:00", isClosed: false },
    { weekday: 2, openTime: "10:00", closeTime: "20:00", isClosed: false },
    { weekday: 3, openTime: "10:00", closeTime: "20:00", isClosed: false },
    { weekday: 4, openTime: "10:00", closeTime: "20:00", isClosed: false },
    { weekday: 5, openTime: "10:00", closeTime: "21:00", isClosed: false },
    { weekday: 6, openTime: "10:00", closeTime: "21:00", isClosed: false },
  ]);

  await db.insert(holiday).values([
    { date: "2026-01-26", label: "Republic Day — Studio Closed" },
  ]);

  await db.insert(coupon).values([
    {
      code: "LUMIERE10",
      description: "10% off your first appointment",
      type: "percent",
      value: 10,
      minAmount: 100000,
      maxDiscount: 50000,
      active: true,
    },
    {
      code: "WELCOME500",
      description: "₹500 off on bookings above ₹4,000",
      type: "fixed",
      value: 50000,
      minAmount: 400000,
      active: true,
    },
    {
      code: "BRIDAL15",
      description: "15% off bridal packages",
      type: "percent",
      value: 15,
      minAmount: 1000000,
      maxDiscount: 200000,
      active: true,
    },
  ]);

  await db.insert(promoBanner).values([
    {
      title: "Monsoon Skin Reset",
      subtitle: "HydraFacial Platinum at 20% off through the season",
      code: "LUMIERE10",
      ctaLabel: "Book a facial",
      ctaHref: "/services?category=skin",
      image: images.spa,
      active: true,
    },
    {
      title: "Bridal Atelier",
      subtitle: "Six appointments, one unhurried programme",
      ctaLabel: "Explore the package",
      ctaHref: "/packages",
      image: images.bridal,
      active: true,
    },
  ]);

  await db.insert(review).values([
    {
      authorName: "Nandita Rao",
      rating: 5,
      comment:
        "Meher rebuilt my skin barrier over three sessions after a bad reaction. She is candid, precise and never pushes a product she does not believe in.",
      serviceId: bySlug.get("hydrafacial-platinum")?.id ?? null,
      stylistId: stylistBySlug.get("meher-kapoor")?.id ?? null,
      published: true,
      featured: true,
    },
    {
      authorName: "Vikram Shetty",
      rating: 5,
      comment:
        "Aarav understood exactly what I wanted from one consultation. Six months on, the colour still looks like the day we finished it.",
      serviceId: bySlug.get("balayage-gloss")?.id ?? null,
      stylistId: stylistBySlug.get("aarav-mehta")?.id ?? null,
      published: true,
      featured: true,
    },
    {
      authorName: "Sara Bhandari",
      rating: 5,
      comment:
        "The bridal trial was thorough and calm. On the day Zoya arrived early, worked quietly and the photographs look like the reference images.",
      serviceId: bySlug.get("bridal-makeup-trial")?.id ?? null,
      stylistId: stylistBySlug.get("zoya-rahman")?.id ?? null,
      published: true,
      featured: true,
    },
    {
      authorName: "Priya Nair",
      rating: 4,
      comment:
        "The spa suite is the quietest room in Mumbai and Devika's deep tissue work is genuinely therapeutic.",
      serviceId: bySlug.get("signature-spa")?.id ?? null,
      stylistId: stylistBySlug.get("devika-rao")?.id ?? null,
      published: true,
      featured: false,
    },
  ]);

  console.log(
    `Seeded ${insertedServices.length + insertedPackages.length} services, ${insertedStylists.length} stylists, ${links.length} stylist-service links.`,
  );
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
