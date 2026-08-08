import { Types } from "mongoose";

export function id() {
  return new Types.ObjectId();
}

export function buildRole(overrides = {}) {
  return {
    _id: id(),
    name: "user",
    description: "Registrovani korisnik",
    permissions: ["view_dashboard"],
    isDefault: true,
    priority: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildUser(overrides = {}) {
  return {
    _id: id(),
    email: "korisnik@example.com",
    firstName: "Marko",
    lastName: "Markovic",
    phone: "0601234567",
    password: "$2b$12$hashedpasswordvaluehere",
    googleId: null,
    provider: "local",
    avatar: "",
    role: buildRole(),
    status: "active",
    confirmed: true,
    resetToken: null,
    resetTokenExpiration: null,
    confirmToken: null,
    confirmTokenExpiration: null,
    acceptance: true,
    lastLogin: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildPartner(overrides = {}) {
  return {
    _id: id(),
    userId: buildUser(),
    commissionRate: 10,
    isActive: true,
    notes: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildCategory(overrides = {}) {
  return {
    _id: id(),
    name: "Kolekcija",
    slug: "kolekcija",
    domain: "product",
    parent: null,
    shortDescription: "Opis kategorije",
    longDescription: "",
    featureImage: null,
    isIndexable: true,
    meta: { priority: 0, isActive: true },
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildTag(overrides = {}) {
  return {
    _id: id(),
    name: "Leto",
    slug: "leto",
    domain: "product",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildCoupon(overrides = {}) {
  return {
    _id: id(),
    code: "DOBRODOSLI10",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 0,
    maxUses: null,
    maxUsesPerUser: 1,
    usedCount: 0,
    usageHistory: [],
    applicableProducts: [],
    partner: null,
    validFrom: new Date("2026-01-01"),
    validUntil: new Date("2026-12-31"),
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildCommissionEntry(overrides = {}) {
  return {
    _id: id(),
    partner: id(),
    order: id(),
    baseValue: 2000,
    rate: 10,
    amount: 200,
    status: "pending",
    earnedAt: null,
    reversedAt: null,
    reversalReason: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildPayoutRequest(overrides = {}) {
  return {
    _id: id(),
    partner: id(),
    amount: 1000,
    status: "requested",
    requestedAt: new Date(),
    approvedAt: null,
    paidAt: null,
    rejectedAt: null,
    adminNote: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildPost(overrides = {}) {
  return {
    _id: id(),
    title: "Kako da izaberete tophalanku",
    slug: "kako-da-izaberete-tophalanku",
    excerpt: "Kratak opis posta",
    content: [{ type: "paragraph", text: "Sadrzaj posta", order: 0 }],
    coverImage: { img: "/images/posts/cover.webp", imgDesc: "Naslovna slika" },
    gallery: [],
    categories: [],
    tags: [],
    author: buildUser(),
    status: "draft",
    publishedAt: null,
    seo: { title: "", description: "", keywords: [] },
    isIndexable: true,
    readingTimeMinutes: 1,
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildContact(overrides = {}) {
  return {
    _id: id(),
    firstName: "Jovana",
    lastName: "Jovanovic",
    email: "jovana@example.com",
    phone: "0641234567",
    topic: "Pitanje o porudžbini",
    message: "Zdravo, zanima me...",
    consent: true,
    status: "new",
    ip: "127.0.0.1",
    userAgent: "test-agent",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildSubscriber(overrides = {}) {
  return {
    _id: id(),
    email: "pretplatnik@example.com",
    status: "subscribed",
    unsubscribeToken: "abc123",
    subscribedAt: new Date(),
    unsubscribedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildTestimonial(overrides = {}) {
  return {
    _id: id(),
    name: "Milica",
    email: "milica@example.com",
    user: null,
    product: null,
    rating: 5,
    message: "Odlicno iskustvo, preporucujem!",
    image: null,
    status: "pending",
    isFeatured: false,
    order: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildProductVariation(overrides = {}) {
  return {
    _id: id(),
    label: "S",
    sku: null,
    price: 2000,
    compareAtPrice: null,
    stock: 10,
    lowStockThreshold: 5,
    image: null,
    order: 0,
    isActive: true,
    ...overrides,
  };
}

export function buildProduct(overrides = {}) {
  return {
    _id: id(),
    name: "Tophalanka Osnovna",
    sku: "th-001",
    slug: "tophalanka-osnovna",
    shortDescription: "Udobna svakodnevna tophalanka",
    longDescription: "",
    categories: [],
    tags: [],
    image: { img: "/images/products/th-001.webp", imgDesc: "Tophalanka" },
    gallery: [],
    videos: [],
    variations: [buildProductVariation()],
    relatedProducts: [],
    faq: [],
    seoKeywords: [],
    badge: "none",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildAddress(overrides = {}) {
  return {
    label: "Kuća",
    city: "Novi Sad",
    postalCode: "21000",
    street: "Bulevar Oslobođenja",
    number: "10",
    hash: "addresshash123",
    isDefault: true,
    ...overrides,
  };
}

export function buildCartItem(overrides = {}) {
  return {
    product: id(),
    variant: id(),
    quantity: 1,
    ...overrides,
  };
}

export function buildOrderItem(overrides = {}) {
  return {
    product: id(),
    variant: id(),
    title: "Tophalanka Osnovna",
    variantLabel: "S",
    sku: "th-001",
    price: 2000,
    quantity: 1,
    image: "/images/products/th-001.webp",
    ...overrides,
  };
}

export function buildOrder(overrides = {}) {
  return {
    _id: id(),
    user: buildUser(),
    contactSnapshot: { firstName: "Marko", lastName: "Markovic", email: "korisnik@example.com" },
    phone: "encrypted-phone-ciphertext",
    address: buildAddress(),
    items: [buildOrderItem()],
    subtotal: 2000,
    shipping: 350,
    coupon: null,
    discountApplied: 0,
    totalPrice: 2350,
    note: "",
    status: "pending",
    cancelToken: "canceltoken123",
    processingAt: null,
    shippedAt: null,
    deliveredAt: null,
    completedAt: null,
    cancelledAt: null,
    returnedAt: null,
    refundedAt: null,
    cancelledBy: null,
    cancellationReason: "",
    returnReason: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export function buildTemporaryOrder(overrides = {}) {
  return {
    _id: id(),
    user: id(),
    contactSnapshot: { firstName: "Marko", lastName: "Markovic", email: "korisnik@example.com" },
    phone: "encrypted-phone-ciphertext",
    address: buildAddress(),
    items: [buildOrderItem()],
    subtotal: 2000,
    shipping: 350,
    coupon: null,
    discountApplied: 0,
    totalPrice: 2350,
    note: "",
    verificationToken: "verifytoken123",
    tokenExpiration: new Date(Date.now() + 60 * 60 * 1000),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

export default {
  id,
  buildRole,
  buildUser,
  buildPartner,
  buildCategory,
  buildTag,
  buildCoupon,
  buildCommissionEntry,
  buildPayoutRequest,
  buildPost,
  buildContact,
  buildSubscriber,
  buildTestimonial,
  buildProductVariation,
  buildProduct,
  buildAddress,
  buildCartItem,
  buildOrderItem,
  buildOrder,
  buildTemporaryOrder,
};
