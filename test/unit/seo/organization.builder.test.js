import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildOrganizationJsonLd } from "../../../src/seo/organization.builder.js";

function fakeReq({ protocol = "https", host = "beautymedica.rs" } = {}) {
  return { protocol, get: (header) => (header === "host" ? host : null) };
}

describe("seo/organization.builder", () => {
  it("always includes the core business fields (name, address, phone)", async () => {
    const result = await buildOrganizationJsonLd(fakeReq());

    assert.equal(result["@type"], "OnlineStore");
    assert.equal(result.telephone, "+381 65 977 4000");
    assert.equal(result.address.addressLocality, "Novi Sad");
  });

  it("includes sameAs since real social profiles are configured", async () => {
    const result = await buildOrganizationJsonLd(fakeReq());
    assert.ok(Array.isArray(result.sameAs));
    assert.ok(result.sameAs.some((url) => url.includes("instagram.com")));
  });

  it("never includes openingHoursSpecification - no physical hours concept for an online shop", async () => {
    const result = await buildOrganizationJsonLd(fakeReq());
    assert.equal("openingHoursSpecification" in result, false);
  });
});
