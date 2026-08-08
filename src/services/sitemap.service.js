import postService from "./post.service.js";
import productService from "./product.service.js";
import categoryService from "./category.service.js";
import tagService from "./tag.service.js";
import { logError } from "../utils/logger.util.js";

const STATIC_PAGES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/o-nama", changefreq: "monthly", priority: "0.6" },
  { path: "/prodavnica", changefreq: "weekly", priority: "0.8" },
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/kontakt", changefreq: "monthly", priority: "0.6" },
  { path: "/faq", changefreq: "monthly", priority: "0.4" },
  { path: "/politika-privatnosti", changefreq: "yearly", priority: "0.2" },
  { path: "/uslovi-koriscenja", changefreq: "yearly", priority: "0.2" },
];

// Category/tag archive pages don't carry a per-item "last changed" date the way
// entity pages do (adding/removing a product from a category doesn't touch the
// category document itself), so these are listed without <lastmod> rather than
// stamping them with a fabricated one.
const CATEGORY_PATH_BY_DOMAIN = {
  post: (slug) => `/blog/kategorija/${slug}`,
  product: (slug) => `/prodavnica/kategorija/${slug}`,
};
const TAG_PATH_BY_DOMAIN = {
  post: (slug) => `/blog/tag/${slug}`,
  product: (slug) => `/prodavnica/tag/${slug}`,
};
const TAXONOMY_DOMAINS = ["post", "product"];

// Each data source is fetched defensively - if one repository call fails, the
// rest of the sitemap should still render instead of a 500 on the whole file.
async function safeList(fn, label) {
  try {
    return await fn();
  } catch (error) {
    logError(`[sitemapService] Greška pri učitavanju "${label}" za sitemap`, error);
    return [];
  }
}

function toIso(date) {
  return date ? new Date(date).toISOString() : undefined;
}

export async function getSitemapUrls(base) {
  const [posts, products, categoriesByDomain, tagsByDomain] = await Promise.all([
    safeList(() => postService.listSlugsForSitemap(), "blog"),
    safeList(() => productService.listSlugsForSitemap(), "prodavnica"),
    Promise.all(TAXONOMY_DOMAINS.map((domain) => safeList(() => categoryService.getPublicCategories(domain), `kategorije (${domain})`))),
    Promise.all(TAXONOMY_DOMAINS.map((domain) => safeList(() => tagService.getPublicTags(domain), `tagovi (${domain})`))),
  ]);

  const urls = STATIC_PAGES.map((page) => ({
    loc: `${base}${page.path}`,
    changefreq: page.changefreq,
    priority: page.priority,
  }));

  for (const post of posts) {
    if (!post?.slug) continue;
    urls.push({ loc: `${base}/blog/${post.slug}`, changefreq: "monthly", priority: "0.6", lastmod: toIso(post.updatedAt) });
  }
  for (const product of products) {
    if (!product?.slug) continue;
    urls.push({ loc: `${base}/prodavnica/${product.slug}`, changefreq: "weekly", priority: "0.7", lastmod: toIso(product.updatedAt) });
  }

  TAXONOMY_DOMAINS.forEach((domain, index) => {
    for (const category of categoriesByDomain[index]) {
      if (!category?.slug) continue;
      urls.push({ loc: `${base}${CATEGORY_PATH_BY_DOMAIN[domain](category.slug)}`, changefreq: "weekly", priority: "0.5" });
    }
    for (const tag of tagsByDomain[index]) {
      if (!tag?.slug) continue;
      urls.push({ loc: `${base}${TAG_PATH_BY_DOMAIN[domain](tag.slug)}`, changefreq: "weekly", priority: "0.4" });
    }
  });

  return urls;
}

export default { getSitemapUrls };
