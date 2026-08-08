import { describe, it } from "node:test";
import assert from "node:assert/strict";
import postService from "../../../src/services/post.service.js";
import categoryService from "../../../src/services/category.service.js";
import { generateLlmsTxt } from "../../../src/services/llms-txt.service.js";

function mockAllSources(t, { posts = [], categories = [] } = {}) {
  t.mock.method(postService, "findPublishedPosts", async () => ({ data: posts }));
  t.mock.method(categoryService, "getPublicCategories", async () => categories);
}

describe("llms-txt.service", () => {
  it("always includes the H1 title, summary blockquote, and contact line", async (t) => {
    mockAllSources(t, {});
    const output = await generateLlmsTxt("https://beautymedica.rs");
    assert.ok(output.startsWith("# Top Helanke"));
    assert.ok(output.includes("top.helanke.ns@gmail.com"));
  });

  it("always includes the static 'Ostalo' section and a sitemap.xml pointer", async (t) => {
    mockAllSources(t, {});
    const output = await generateLlmsTxt("https://beautymedica.rs");
    assert.ok(output.includes("## Ostalo"));
    assert.ok(output.includes("https://beautymedica.rs/sitemap.xml"));
  });

  it("always includes the Prodavnica section with the full-catalog link, even with zero categories", async (t) => {
    mockAllSources(t, { categories: [] });
    const output = await generateLlmsTxt("https://beautymedica.rs");
    assert.ok(output.includes("## Prodavnica"));
    assert.ok(output.includes("Ceo katalog: https://beautymedica.rs/prodavnica"));
  });

  it("lists blog posts with links, and omits the section when there are none", async (t) => {
    mockAllSources(t, { posts: [{ naslov: "Kako izabrati tophalanku", slug: "kako-izabrati", kratakOpis: "Vodič." }] });
    const withPosts = await generateLlmsTxt("https://beautymedica.rs");
    assert.ok(withPosts.includes("- [Kako izabrati tophalanku](https://beautymedica.rs/blog/kako-izabrati): Vodič."));

    mockAllSources(t, { posts: [] });
    const withoutPosts = await generateLlmsTxt("https://beautymedica.rs");
    assert.ok(!withoutPosts.includes("## Blog"));
  });

  it("still returns a valid document when a data source throws", async (t) => {
    t.mock.method(postService, "findPublishedPosts", async () => {
      throw new Error("DB unavailable");
    });
    t.mock.method(categoryService, "getPublicCategories", async () => {
      throw new Error("DB unavailable");
    });

    const output = await generateLlmsTxt("https://beautymedica.rs");
    assert.ok(output.startsWith("# Top Helanke"));
    assert.ok(!output.includes("## Blog"));
  });
});
