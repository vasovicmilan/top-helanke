import BUSINESS from "../config/business.config.js";

// Rendered once per request into every page via res.locals.orgJsonLd (set in
// locals.config.js) - unlike generateSeo()'s per-type builders, this doesn't vary
// by page, so it doesn't go through that registry.
//
// No openingHoursSpecification here - unlike a physical wellness center with
// staff schedules, an online shop has no meaningful "open hours" concept to
// expose in structured data.
export async function buildOrganizationJsonLd(req) {
  const base = `${req.protocol}://${req.get("host")}`;

  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: BUSINESS.name,
    legalName: BUSINESS.legalName,
    alternateName: BUSINESS.alternateName,
    url: base,
    email: BUSINESS.email,
    telephone: BUSINESS.phone,
    image: `${base}${BUSINESS.logo}`,
    logo: `${base}${BUSINESS.logo}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS.address.streetAddress,
      addressLocality: BUSINESS.address.addressLocality,
      postalCode: BUSINESS.address.postalCode,
      addressCountry: BUSINESS.address.addressCountry,
    },
    ...(BUSINESS.sameAs.length ? { sameAs: BUSINESS.sameAs } : {}),
  };
}

export default { buildOrganizationJsonLd };
