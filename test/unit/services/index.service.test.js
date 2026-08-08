import { describe, it } from "node:test";
import assert from "node:assert/strict";
import productService from "../../../src/services/product.service.js";
import testimonialService from "../../../src/services/testimonial.service.js";
import postService from "../../../src/services/post.service.js";
import contactService from "../../../src/services/contact.service.js";
import newsLetterService from "../../../src/services/news-letter.service.js";
import * as indexService from "../../../src/services/index.service.js";

describe("index.service", () => {
  describe("getLandingPageData", () => {
    it("aggregates featured products, testimonials, and posts", async (t) => {
      t.mock.method(productService, "listPublicProducts", async () => ({ data: [{ id: "p1" }, { id: "p2" }] }));
      t.mock.method(testimonialService, "getApprovedTestimonials", async () => [{ id: "t1" }]);
      t.mock.method(postService, "findPublishedPosts", async () => ({ data: [{ id: "post1" }] }));

      const result = await indexService.getLandingPageData({ featuredProductLimit: 2 });

      assert.equal(result.featuredProducts.length, 2);
      assert.equal(result.testimonials.length, 1);
      assert.equal(result.latestPosts.length, 1);
      assert.ok(result.seo.pageTitle);
    });
  });

  describe("submission pass-throughs", () => {
    it("submitContactForm validates required fields before delegating", async () => {
      await assert.rejects(() => indexService.submitContactForm({}), (err) => err.statusCode === 400);
    });

    it("submitContactForm delegates to contactService.submitContact when valid", async (t) => {
      const submitMock = t.mock.method(contactService, "submitContact", async () => ({ message: "ok" }));
      await indexService.submitContactForm({ firstName: "A", email: "a@b.com", message: "Zdravo" }, { ip: "127.0.0.1" });
      assert.equal(submitMock.mock.calls.length, 1);
    });

    it("submitTestimonialForm validates rating and message before delegating", async () => {
      await assert.rejects(() => indexService.submitTestimonialForm({}), (err) => err.statusCode === 400);
    });

    it("submitNewsletterForm requires an email", async () => {
      await assert.rejects(() => indexService.submitNewsletterForm(), (err) => err.statusCode === 400);
    });

    it("submitNewsletterForm delegates to newsLetterService.subscribe", async (t) => {
      const subscribeMock = t.mock.method(newsLetterService, "subscribe", async () => ({ message: "ok" }));
      await indexService.submitNewsletterForm("a@b.com");
      assert.equal(subscribeMock.mock.calls.length, 1);
    });

    it("unsubscribeNewsletter requires a token", async () => {
      await assert.rejects(() => indexService.unsubscribeNewsletter(), (err) => err.statusCode === 400);
    });
  });
});
