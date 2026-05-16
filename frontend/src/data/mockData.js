export const homeConfig = {
  brand: "Noir Oudh",
  legacySectionImage:
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=80",
  heroSlides: [
    {
      image:
        "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=80",
      eyebrow: "The Essence Of Legacy",
      title: "Timeless by Nature. Eternal in Essence.",
      subtitle: "Crafted from the rarest ouds, our perfumes embody elegance, depth, and heritage.",
    },
    {
      image:
        "https://images.unsplash.com/photo-1615634262417-5b3d3437ccfd?auto=format&fit=crop&w=1600&q=80",
      eyebrow: "Crafted For Collectors",
      title: "Rare woods, ambered warmth, and a ceremonial finish.",
      subtitle: "A slower, darker fragrance experience with heritage-led composition and modern polish.",
    },
  ],
  heroVideo:
    "https://cdn.coverr.co/videos/coverr-a-bottle-of-perfume-on-the-table-1561534018286?download=1080p",
  heroPoster:
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=80",
  headline: "A cinematic house of Dubai-inspired perfumery.",
  subheading:
    "Rare resins, glowing saffron, velvet oud, and elevated ritual objects composed for modern collectors.",
  featuredSlugs: ["noir-oudh-elixir", "desert-gold-veil", "rose-sultanate"],
};

export const collections = [
  {
    title: "Midnight Majlis",
    description: "Smoked woods, amber silk, and candlelit depth for evening ceremony.",
    accent: "from-[#a36a17]/60 via-[#1e160b] to-transparent",
  },
  {
    title: "Golden Dunes",
    description: "Saffron citrus and mineral musk lifted by sunlit desert air.",
    accent: "from-[#d4a54a]/70 via-[#33220d] to-transparent",
  },
  {
    title: "Velvet Rose",
    description: "Damascena petals, dark plum, and creamy sandal for intimate projection.",
    accent: "from-[#7c4b42]/70 via-[#1e1514] to-transparent",
  },
];

export const perfumes = [
  {
    _id: "noir-oudh-elixir",
    slug: "noir-oudh-elixir",
    name: "Noir Oudh Elixir",
    category: "Extrait de Parfum",
    price: 14900,
    rating: 4.9,
    reviewsCount: 128,
    image:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1615634262417-5b3d3437ccfd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80",
    ],
    notes: [
      { label: "Saffron", strength: 88 },
      { label: "Cambodian Oud", strength: 97 },
      { label: "Leather Smoke", strength: 82 },
      { label: "Amber Resin", strength: 74 },
    ],
    description:
      "A dark, polished extrait that opens with luminous saffron before melting into lacquered oud, suede smoke, and ambered incense.",
    badge: "Best Seller",
    mood: "Velvet, smoky, magnetic",
    sizeOptions: [
      { label: "50ml", stock: 6 },
      { label: "100ml", stock: 12 },
    ],
    stock: 18,
  },
  {
    _id: "desert-gold-veil",
    slug: "desert-gold-veil",
    name: "Desert Gold Veil",
    category: "Parfum Intense",
    price: 12800,
    rating: 4.8,
    reviewsCount: 96,
    image:
      "https://images.unsplash.com/photo-1615634262417-5b3d3437ccfd?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1615634262417-5b3d3437ccfd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
    ],
    notes: [
      { label: "Bergamot", strength: 63 },
      { label: "Date Nectar", strength: 76 },
      { label: "Sandalwood", strength: 85 },
      { label: "White Musk", strength: 68 },
    ],
    description:
      "Radiant fruit and sun-warmed woods wrapped in an elegant gold haze designed for soft projection and long dry-down.",
    badge: "New Arrival",
    mood: "Radiant, creamy, effortless",
    sizeOptions: [
      { label: "50ml", stock: 8 },
      { label: "100ml", stock: 16 },
    ],
    stock: 24,
  },
  {
    _id: "rose-sultanate",
    slug: "rose-sultanate",
    name: "Rose Sultanate",
    category: "Eau de Parfum",
    price: 11900,
    rating: 4.7,
    reviewsCount: 64,
    image:
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80",
    ],
    notes: [
      { label: "Rose Absolute", strength: 94 },
      { label: "Plum Skin", strength: 57 },
      { label: "Patchouli", strength: 72 },
      { label: "Vanilla Bean", strength: 69 },
    ],
    description:
      "Plush rose petals layered over dark fruit and cashmere woods with a modern Gulf-inspired opulence.",
    badge: "Collector",
    mood: "Floral, plush, regal",
    sizeOptions: [
      { label: "30ml", stock: 3 },
      { label: "100ml", stock: 6 },
    ],
    stock: 9,
  },
  {
    _id: "amber-mirage-reserve",
    slug: "amber-mirage-reserve",
    name: "Amber Mirage Reserve",
    category: "Extrait de Parfum",
    price: 16700,
    rating: 5,
    reviewsCount: 43,
    image:
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
    ],
    notes: [
      { label: "Labdanum", strength: 90 },
      { label: "Frankincense", strength: 84 },
      { label: "Tonka", strength: 66 },
      { label: "Oud Smoke", strength: 78 },
    ],
    description:
      "Dense amber, polished resins, and sacred smoke engineered for statement evenings and long-lasting presence.",
    badge: "Limited",
    mood: "Dense, resinous, commanding",
    sizeOptions: [
      { label: "50ml", stock: 2 },
      { label: "100ml", stock: 4 },
    ],
    stock: 6,
  },
];

export const testimonials = [
  {
    name: "Aaliyah Rahman",
    role: "Creative Director, Dubai",
    quote:
      "The whole experience feels like stepping into a private fragrance salon. Quietly extravagant and beautifully paced.",
  },
  {
    name: "Yousef Kareem",
    role: "Collector, Abu Dhabi",
    quote:
      "Every touchpoint feels intentional, from the cinematic scroll to the way notes unfold on the product pages.",
  },
  {
    name: "Mira Sethi",
    role: "Fashion Buyer, London",
    quote:
      "A luxury commerce experience with editorial confidence. It feels more like a campaign film than a storefront.",
  },
];

export const stats = [
  { label: "Signature compositions", value: "24" },
  { label: "Global dispatch regions", value: "38" },
  { label: "Average longevity", value: "12h" },
  { label: "Five-star client notes", value: "2.4k" },
];

export const cartItems = perfumes.slice(0, 2).map((item, index) => ({
  ...item,
  quantity: index + 1,
}));

export const orders = [
  { id: "NR-48291", customer: "Aaliyah Rahman", total: 27800, status: "Packed" },
  { id: "NR-48292", customer: "Mira Sethi", total: 14900, status: "Processing" },
  { id: "NR-48293", customer: "Yousef Kareem", total: 33400, status: "Delivered" },
];
