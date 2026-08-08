import postService from "./post.service.js";
import categoryService from "./category.service.js";
import BUSINESS from "../config/business.config.js";
import { logError } from "../utils/logger.util.js";

// llms.txt (https://llmstxt.org) is a plain-markdown index aimed at LLM crawlers
// and answer engines (ChatGPT/Perplexity/Claude-style browsing, Google's AI
// Overviews, etc.) rather than classic search bots - the same role robots.txt/
// sitemap.xml play for traditional crawlers, but written in prose+links an LLM
// can summarize directly instead of a machine-only format. Generated from live
// data (same pattern as sitemap.service.js) rather than hand-maintained, so it
// can't silently go stale as products/posts change.

async function safeList(fn, label) {
  try {
    return await fn();
  } catch (error) {
    logError(`[llmsTxtService] Greška pri učitavanju "${label}" za llms.txt`, error);
    return [];
  }
}

function postLine(base, post) {
  const desc = post.kratakOpis ? `: ${post.kratakOpis}` : "";
  return `- [${post.naslov}](${base}/blog/${post.slug})${desc}`;
}

function categoryLine(base, path, category) {
  return `- [${category.naziv}](${base}${path}/${category.slug})`;
}

export async function generateLlmsTxt(base) {
  const [postsResult, productCategories] = await Promise.all([
    safeList(() => postService.findPublishedPosts({ page: 1, limit: 10 }), "blog"),
    safeList(() => categoryService.getPublicCategories("product"), "kategorije prodavnice"),
  ]);

  const posts = postsResult.data || [];

  const lines = [
    `# ${BUSINESS.name}`,
    "",
    `> ${BUSINESS.legalName} - online prodavnica (${BUSINESS.address.addressLocality}, Srbija).`,
    "",
    `Kontakt: ${BUSINESS.email} | ${BUSINESS.phone} | ${BUSINESS.address.full}`,
    "",
  ];

  lines.push("## Prodavnica", "");
  if (productCategories.length > 0) {
    productCategories.forEach((category) => lines.push(categoryLine(base, "/prodavnica/kategorija", category)));
    lines.push("");
  }
  lines.push(`Ceo katalog: ${base}/prodavnica`, "");

  if (posts.length > 0) {
    lines.push("## Blog", "");
    posts.forEach((post) => lines.push(postLine(base, post)));
    lines.push("", `Svi članci: ${base}/blog`, "");
  }

  lines.push(
    "## Ostalo",
    "",
    `- [O nama](${base}/o-nama)`,
    `- [Kontakt](${base}/kontakt)`,
    `- [FAQ](${base}/faq)`,
    `- [Mapa sajta (sitemap.xml)](${base}/sitemap.xml)`,
    ""
  );

  return lines.join("\n");
}

export default { generateLlmsTxt };
