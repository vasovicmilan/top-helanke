import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildPayoutRequestFilter } from "../../../../src/repositories/filters/payout-request.filter.js";
import { id } from "../../../helpers/factories.js";

describe("payout-request.filter (buildPayoutRequestFilter)", () => {
  it("returns an empty filter when nothing is provided", () => {
    assert.deepEqual(buildPayoutRequestFilter(), {});
  });

  it("filters by partner", () => {
    const partnerId = id();
    assert.equal(buildPayoutRequestFilter({ partner: partnerId }).partner, partnerId);
  });

  it("filters by a single status", () => {
    assert.equal(buildPayoutRequestFilter({ status: "paid" }).status, "paid");
  });

  it("statusIn takes precedence over (overwrites) a single status when both are given - the exact shape used to guard Partner deletion (requested+approved)", () => {
    const filter = buildPayoutRequestFilter({ status: "paid", statusIn: ["requested", "approved"] });
    assert.deepEqual(filter.status, { $in: ["requested", "approved"] });
  });

  it("combines multiple filters at once", () => {
    const partnerId = id();
    const filter = buildPayoutRequestFilter({ partner: partnerId, statusIn: ["requested", "approved"] });
    assert.deepEqual(filter, {
      partner: partnerId,
      status: { $in: ["requested", "approved"] },
    });
  });
});
