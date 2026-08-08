// Single source of truth for the shop's business identity - contact channels
// and legal name. Consumed by both the public contact page (index.presenter.js)
// and the site-wide Organization JSON-LD (seo/organization.builder.js), so a
// future address/phone change only needs updating here once instead of
// drifting between the two.
//
// TODO(sadržaj): sve vrednosti ispod su i dalje Top Helanke podaci (adresa,
// telefon, geo koordinate, društvene mreže) - zameniti stvarnim podacima za
// tophalanke prodavnicu pre puštanja u produkciju.
export const BUSINESS = {
  name: "Top Helanke",
  legalName: "Top Helanke wellness centar",
  // Schema.org's correct field for a trading/AKA name distinct from the legal
  // name - the domain is beautymedica.rs, but "Beauty Medica" appeared nowhere
  // in the site's own content or structured data before this, so a search for
  // that name had nothing on-site to match against.
  alternateName: "Beauty Medica",
  email: "top.helanke.ns@gmail.com",
  phone: "+381 65 977 4000",
  phoneHref: "+38165977400",

  address: {
    streetAddress: "Maksima Gorkog 6b",
    addressLocality: "Novi Sad",
    postalCode: "21120",
    addressCountry: "RS",
    full: "Maksima Gorkog 6b, 21120 Novi Sad, Republika Srbija",
  },

  geo: {
    latitude: 45.24961274772971,
    longitude: 19.843611977018323,
  },

  logo: "/images/site/default-og.webp",

  sameAs: [
    "https://www.instagram.com/estetik.lab.ns",
    "https://www.facebook.com/share/1BrebmE8UG/",
    "https://www.youtube.com/channel/UCeM0B40yqnauvr0oKr6t47g",
    "https://www.tiktok.com/@estetik.lab",
  ],
};

export default BUSINESS;