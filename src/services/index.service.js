import productService from "./product.service.js";
import testimonialService from "./testimonial.service.js";
import postService from "./post.service.js";
import contactService from "./contact.service.js";
import newsLetterService from "./news-letter.service.js";
import { buildPageSeo } from "../seo/index.js";
import { validationError } from "../utils/error.util.js";

export async function getLandingPageData({
  featuredProductLimit = 8,
  testimonialLimit = 6,
  latestPostLimit = 3,
} = {}) {
  const [featuredProducts, testimonials, latestPosts] = await Promise.all([
    productService.listPublicProducts({ filters: { badge: "featured" }, limit: featuredProductLimit }),
    testimonialService.getApprovedTestimonials({ limit: testimonialLimit, featuredOnly: true, random: true }),
    postService.findPublishedPosts({ limit: latestPostLimit }),
  ]);

  const seo = buildPageSeo({
    title: "Tophalanke Shop | Vaša omiljena kolekcija",
    description: "Pregledajte našu kolekciju tophalanki i naručite online, uz brzu dostavu.",
    canonical: "/",
    isIndexable: true,
    type: "website",
  });

  return {
    featuredProducts: featuredProducts.data || [],
    testimonials,
    latestPosts: latestPosts.data || [],
    seo,
  };
}

export async function getAboutPageData() {
  const seo = buildPageSeo({
    title: "O nama",
    description: "Saznajte više o našoj prodavnici i filozofiji koja stoji iza kolekcije.",
    canonical: "/o-nama",
    isIndexable: true,
  });
  return { seo };
}

export async function getPartnershipPageData() {
  const seo = buildPageSeo({
    title: "Partnerski program",
    description: "Zarađujte proviziju deleći svoj link - saznajte kako funkcioniše partnerski program.",
    canonical: "/partnerski-program",
    isIndexable: true,
  });
  return { seo };
}

export async function getPrivacyPolicyPageData() {
  const seo = buildPageSeo({
    title: "Politika privatnosti",
    description: "Informacije o zaštiti podataka o ličnosti i privatnosti korisnika sajta.",
    canonical: "/politika-privatnosti",
    isIndexable: true,
  });
  return { seo };
}

export async function getTermsAndConditionsPageData() {
  const seo = buildPageSeo({
    title: "Uslovi korišćenja",
    description: "Uslovi korišćenja sajta i pravila poručivanja.",
    canonical: "/uslovi-koriscenja",
    isIndexable: true,
  });
  return { seo };
}

export async function getFaqPageData() {
  const seo = buildPageSeo({
    title: "Česta pitanja (FAQ)",
    description: "Odgovori na najčešća pitanja o poručivanju, dostavi, plaćanju i povratu.",
    canonical: "/faq",
    isIndexable: true,
  });
  return { seo };
}

export async function getContactPageData() {
  const seo = buildPageSeo({
    title: "Kontakt",
    description: "Kontaktirajte nas - adresa, telefon, email i forma za brz odgovor na vaša pitanja.",
    canonical: "/kontakt",
    isIndexable: true,
  });
  return { seo };
}

// ==================== PUBLIC SUBMISSION ENDPOINTS ====================
// Thin pass-throughs kept here (rather than requiring the contact/blog/marketing
// controllers to import three separate services) since these are exactly the forms
// that live on general-purpose public pages (footer newsletter box, contact page,
// "leave a review" widget) rather than one specific domain's own page.

export async function submitContactForm(data, meta) {
  if (!data?.firstName || !data?.email || !data?.message) {
    validationError("Sva obavezna polja moraju biti popunjena");
  }
  return contactService.submitContact(data, meta);
}

export async function submitTestimonialForm(data) {
  if (!data?.rating || !data?.message) {
    validationError("Ocena i komentar su obavezni");
  }
  return testimonialService.submitTestimonial(data);
}

export async function submitNewsletterForm(email) {
  if (!email) validationError("email");
  return newsLetterService.subscribe(email);
}

export async function unsubscribeNewsletter(token) {
  if (!token) validationError("token");
  return newsLetterService.unsubscribe(token);
}

export default {
  getLandingPageData,
  getAboutPageData,
  getPartnershipPageData,
  getPrivacyPolicyPageData,
  getTermsAndConditionsPageData,
  getFaqPageData,
  getContactPageData,
  submitContactForm,
  submitTestimonialForm,
  submitNewsletterForm,
  unsubscribeNewsletter,
};
