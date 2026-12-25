import type { Category, Product } from "@/types/catalog";

const productImage = (file: string, alt: string) => ({
  url: `/products/${file}`,
  alt,
});

export const sampleCategories: Category[] = [
  {
    slug: "baby-gifts",
    name: "Baby & Newborn Gifts",
    description:
      "Customised hampers, hangers and keepsakes for little ones.",
    imageUrl: "/products/baby-girl-gift-hamper-1.jpg",
    imageAlt: "Purple princess-themed baby girl gift hamper with clothes and shoes",
  },
  {
    slug: "chocolate-bouquets",
    name: "Chocolate & Sweet Bouquets",
    description: "Handcrafted chocolate bouquets and sweet gift boxes.",
    imageUrl: "/products/dairy-milk-chocolate-bouquet-1.jpg",
    imageAlt: "Hand-tied Cadbury Dairy Milk chocolate bouquet with blue ribbon",
  },
  {
    slug: "gift-hampers",
    name: "Gift Hampers",
    description: "Curated hampers for him, her and every special occasion.",
    imageUrl: "/products/mens-grooming-gift-hamper-1.jpg",
    imageAlt: "Black men's grooming gift hamper with Nivea, Clear and Oral-B products",
  },
  {
    slug: "romantic-gifts",
    name: "Romantic Gifts",
    description: "Teddy bears, bouquets and romantic surprise sets.",
    imageUrl: "/products/romantic-teddy-bouquet-combo-1.jpg",
    imageAlt:
      "Romantic teddy bear, flower bouquet and chocolate bouquet with balloons",
  },
];

export const sampleProducts: Product[] = [
  {
    id: "sample-1",
    slug: "baby-girl-gift-hamper",
    name: "Baby Girl Gift Hamper — Mamu-Mami Ki Jaan",
    categorySlug: "baby-gifts",
    categoryName: "Baby & Newborn Gifts",
    price: 10500,
    compareAtPrice: null,
    shortDescription:
      "Purple princess-themed baby girl hamper with clothes, shoes and baby care essentials.",
    description:
      "A complete welcome gift for a new baby girl — a decorated hanger filled with tiny outfits, soft shoes, baby care products and a cuddly doll, finished with fluffy flowers and a personalised name plaque. Customisable with any name or message you like.",
    images: [
      productImage(
        "baby-girl-gift-hamper-1.jpg",
        "Purple princess-themed baby girl gift hamper with clothes, shoes and baby care products",
      ),
      productImage(
        "baby-girl-gift-hamper-2.jpg",
        "Baby girl gift hamper being presented to new parents",
      ),
    ],
    colors: [
      { name: "Lilac", hex: "#B794F4" },
      { name: "Pink", hex: "#F472B6" },
    ],
    sizes: [],
    stock: 8,
    isFeatured: true,
    isNew: false,
    isBestSeller: true,
  },
  {
    id: "sample-2",
    slug: "romantic-teddy-bouquet-combo",
    name: "Romantic Teddy, Bouquet & Chocolate Combo",
    categorySlug: "romantic-gifts",
    categoryName: "Romantic Gifts",
    price: 13500,
    compareAtPrice: null,
    shortDescription:
      "Complete surprise set with a large teddy, flower bouquet, chocolate bouquet and balloon décor.",
    description:
      "Everything you need for a magical surprise — a large cuddly teddy bear, a hand-tied flower bouquet, a Dairy Milk chocolate bouquet and a butterfly balloon arrangement with fairy lights, styled around a small cake. Colours and message can be customised for birthdays, anniversaries and proposals.",
    images: [
      productImage(
        "romantic-teddy-bouquet-combo-1.jpg",
        "Large teddy bear, flower bouquet, chocolate bouquet and butterfly balloon décor",
      ),
      productImage(
        "romantic-teddy-bouquet-combo-2.jpg",
        "Couple celebrating with a teddy bear, flower bouquet and balloon setup",
      ),
      productImage(
        "romantic-teddy-bouquet-combo-3.jpg",
        "Teddy bear, flower bouquet and Dairy Milk chocolate bouquet surprise",
      ),
      productImage(
        "romantic-teddy-bouquet-combo-4.jpg",
        "Close-up of teddy bear with flower and chocolate bouquets",
      ),
    ],
    colors: [
      { name: "Pink & White", hex: "#F9A8D4" },
      { name: "Red", hex: "#EF4444" },
      { name: "Lilac", hex: "#C4B5FD" },
    ],
    sizes: [],
    stock: 8,
    isFeatured: true,
    isNew: false,
    isBestSeller: true,
  },
  {
    id: "sample-3",
    slug: "customised-baby-hanger-gift-set",
    name: "Customised Baby Hanger Gift Set",
    categorySlug: "baby-gifts",
    categoryName: "Baby & Newborn Gifts",
    price: 8500,
    compareAtPrice: null,
    shortDescription:
      "Personalised baby clothes hanger with themed decoration and a keepsake name plaque.",
    description:
      "A handmade baby clothes hanger gift set, decorated with the baby's name and charming themed cut-outs. A thoughtful keepsake for newborn welcomes, naming ceremonies and baby showers — customisable in pink, blue or any theme you love.",
    images: [
      productImage(
        "customised-baby-hanger-gift-set-1.jpg",
        "Personalised pink baby clothes hanger gift set with the name Zainab Naaz",
      ),
      productImage(
        "customised-baby-hanger-gift-set-2.jpg",
        "Pink baby hanger gift set with clothes hangers and baby shoe decorations",
      ),
    ],
    colors: [
      { name: "Pink", hex: "#F472B6" },
      { name: "Blue", hex: "#60A5FA" },
      { name: "Custom", hex: "#A855F7" },
    ],
    sizes: [],
    stock: 10,
    isFeatured: true,
    isNew: false,
    isBestSeller: true,
  },
  {
    id: "sample-4",
    slug: "dairy-milk-chocolate-bouquet",
    name: "Dairy Milk Chocolate Bouquet",
    categorySlug: "chocolate-bouquets",
    categoryName: "Chocolate & Sweet Bouquets",
    price: 3500,
    compareAtPrice: null,
    shortDescription:
      "Hand-tied bouquet of Cadbury Dairy Milk bars wrapped in blue and white.",
    description:
      "A novel bouquet made entirely of Cadbury Dairy Milk bars, hand-wrapped in elegant white and black paper and finished with a blue ribbon and flowers. A perfect surprise for birthdays, anniversaries and thank-yous.",
    images: [
      productImage(
        "dairy-milk-chocolate-bouquet-1.jpg",
        "Hand-tied Cadbury Dairy Milk chocolate bar bouquet with blue ribbon and flowers",
      ),
    ],
    colors: [
      { name: "Blue", hex: "#38BDF8" },
      { name: "Pink", hex: "#F472B6" },
      { name: "Red", hex: "#EF4444" },
    ],
    sizes: [],
    stock: 20,
    isFeatured: true,
    isNew: false,
    isBestSeller: true,
  },
  {
    id: "sample-5",
    slug: "mens-grooming-gift-hamper",
    name: "Men's Grooming Gift Hamper",
    categorySlug: "gift-hampers",
    categoryName: "Gift Hampers",
    price: 6500,
    compareAtPrice: null,
    shortDescription:
      "Black gift box packed with grooming essentials — Nivea, Clear, Vaseline, Oral-B and more.",
    description:
      "A ready-to-gift black hamper filled with everyday grooming favourites: Nivea Men face wash, Clear shampoo, Adidas deodorant, Closeup toothpaste, Vaseline lotion, Oral-B toothbrush, a Gillette razor, a soft towel, chocolates and personalised message cards. Perfect for birthdays, Eid and Father's Day.",
    images: [
      productImage(
        "mens-grooming-gift-hamper-1.jpg",
        "Black men's grooming gift hamper with Nivea, Clear, Adidas, Vaseline and Oral-B products",
      ),
      productImage(
        "mens-grooming-gift-hamper-2.jpg",
        "Men's grooming hamper with chocolate bars and personalised gift tags",
      ),
    ],
    colors: [{ name: "Black", hex: "#111827" }],
    sizes: [],
    stock: 10,
    isFeatured: true,
    isNew: false,
    isBestSeller: true,
  },
  {
    id: "sample-6",
    slug: "engagement-chocolate-gift-box",
    name: "Happy Engagement Chocolate Gift Box",
    categorySlug: "chocolate-bouquets",
    categoryName: "Chocolate & Sweet Bouquets",
    price: 4500,
    compareAtPrice: null,
    shortDescription:
      "Personalised 'Happy Engagement' box filled with Dairy Milk bars and a cash note.",
    description:
      "Celebrate their engagement with a handmade gift box — a custom 'Happy Engagement' lid, layers of Dairy Milk chocolate bars tied with satin bows and a surprise cash note for the couple. Names, colours and messages can be personalised on request.",
    images: [
      productImage(
        "engagement-chocolate-gift-box-1.jpg",
        "Happy Engagement chocolate gift box with Dairy Milk bars and a cash note",
      ),
      productImage(
        "engagement-chocolate-gift-box-2.jpg",
        "Close-up of the personalised Happy Engagement gift box lid",
      ),
    ],
    colors: [
      { name: "Pink", hex: "#EC4899" },
      { name: "Lilac", hex: "#C4B5FD" },
    ],
    sizes: [],
    stock: 15,
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
  },
  {
    id: "sample-7",
    slug: "personalised-chocolate-bouquet-frame",
    name: "Personalised Chocolate Bouquet with Frame",
    categorySlug: "chocolate-bouquets",
    categoryName: "Chocolate & Sweet Bouquets",
    price: 5500,
    compareAtPrice: null,
    shortDescription:
      "Chocolate bouquet paired with a personalised framed keepsake and fairy lights.",
    description:
      "A unique gift combination — a Dairy Milk bouquet with red flowers and fairy lights, presented alongside a personalised frame featuring your names, date or a special message. Ideal for Eid, anniversaries, weddings and milestone celebrations.",
    images: [
      productImage(
        "personalised-chocolate-bouquet-frame-1.jpg",
        "Personalised framed keepsake with Dairy Milk chocolate bouquet and red flowers",
      ),
    ],
    colors: [
      { name: "Red & Black", hex: "#DC2626" },
      { name: "Blue & White", hex: "#38BDF8" },
    ],
    sizes: [],
    stock: 12,
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
  },
  {
    id: "sample-8",
    slug: "luxury-jewellery-chocolate-gift-box",
    name: "Luxury Jewellery & Chocolate Gift Box",
    categorySlug: "gift-hampers",
    categoryName: "Gift Hampers",
    price: 12500,
    compareAtPrice: null,
    shortDescription:
      "Red gift box with a jewellery set, Dairy Milk bouquet, plush toy and fairy lights.",
    description:
      "An unforgettable surprise — a plush red gift box holding a traditional gold-tone jewellery set, a Dairy Milk chocolate bouquet wrapped in red roses, a soft plush toy and warm fairy lights. A statement gift for weddings, bridal showers, Eid and anniversaries.",
    images: [
      productImage(
        "luxury-jewellery-chocolate-gift-box-1.jpg",
        "Red luxury gift box with a gold-tone jewellery set, Dairy Milk bouquet and plush toy",
      ),
    ],
    colors: [{ name: "Red", hex: "#B91C1C" }],
    sizes: [],
    stock: 6,
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
  },
  {
    id: "sample-9",
    slug: "rose-cash-gift-box",
    name: "Rose & Cash Gift Box",
    categorySlug: "gift-hampers",
    categoryName: "Gift Hampers",
    price: 8000,
    compareAtPrice: null,
    shortDescription:
      "Black keepsake box with a rose bouquet, fairy lights and a cash surprise.",
    description:
      "A memorable way to gift money — an elegant black box with 'Love What You Do' lettering, a heart of pink roses lit with fairy lights, scattered rose petals and a cash roll. The cash amount can be customised to suit your budget.",
    images: [
      productImage(
        "rose-cash-gift-box-1.jpg",
        "Black gift box with pink rose bouquet, fairy lights and a cash note",
      ),
    ],
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "Pink", hex: "#F472B6" },
    ],
    sizes: [],
    stock: 10,
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
  },
  {
    id: "sample-10",
    slug: "baby-boss-boy-gift-set",
    name: "Baby Boss Boy Gift Set — Ibrahim Express",
    categorySlug: "baby-gifts",
    categoryName: "Baby & Newborn Gifts",
    price: 9500,
    compareAtPrice: null,
    shortDescription:
      "Blue 'Baby Boss' themed hanger gift set with baby essentials and train décor.",
    description:
      "A fun blue-themed gift set for a little boy, built around a decorated hanger with a 'Baby Boss' plaque, train and bunny cut-outs, baby clothes and essential care items. Personalise the name and theme for a truly one-of-a-kind welcome gift.",
    images: [
      productImage(
        "baby-boss-boy-gift-set-1.jpg",
        "Blue Baby Boss themed baby boy gift set with train decorations and baby products",
      ),
    ],
    colors: [{ name: "Blue", hex: "#2563EB" }],
    sizes: [],
    stock: 10,
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
  },
  {
    id: "sample-11",
    slug: "baby-boy-diaper-cake",
    name: "Baby Boy Diaper Cake",
    categorySlug: "baby-gifts",
    categoryName: "Baby & Newborn Gifts",
    price: 5500,
    compareAtPrice: null,
    shortDescription:
      "Two-tier nappy cake decorated with a cute elephant, bunnies and 'BOY' banner.",
    description:
      "A practical and adorable gift for new parents — a two-tier cake made from quality baby nappies, wrapped with satin ribbon and decorated with a sweet elephant topper, bunnies and cloud cut-outs. A show-stopping centrepiece for baby showers and newborn gifts.",
    images: [
      productImage(
        "baby-boy-diaper-cake-1.jpg",
        "Two-tier baby boy diaper cake decorated with an elephant, bunnies and BOY blocks",
      ),
    ],
    colors: [{ name: "Blue", hex: "#60A5FA" }],
    sizes: [],
    stock: 12,
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
  },
];
