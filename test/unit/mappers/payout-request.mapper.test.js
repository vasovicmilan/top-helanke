import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Types } from "mongoose";
import { mapPayoutRequestForAdminDetail, translateStatus } from "../../../src/mappers/payout-request.mapper.js";

function baseRequest(overrides = {}) {
  return {
    _id: new Types.ObjectId(),
    amount: 5000,
    status: "requested",
    requestedAt: new Date(),
    ...overrides,
  };
}

describe("payout-request.mapper", () => {
  describe("translateStatus", () => {
    it("translates every known status", () => {
      assert.equal(translateStatus("requested"), "Zatraženo");
      assert.equal(translateStatus("approved"), "Odobreno");
      assert.equal(translateStatus("paid"), "Isplaćeno");
      assert.equal(translateStatus("rejected"), "Odbijeno");
    });
  });

  describe("earner name resolution", () => {
    it("resolves a populated partner's linked user name", () => {
      const request = baseRequest({
        partner: { userId: { firstName: "Petar", lastName: "Petrovic" } },
      });
      assert.equal(mapPayoutRequestForAdminDetail(request).earnerName, "Petar Petrovic");
    });

    it("shows Nepoznato for a partner with no populated data (dangling or never-populated ref)", () => {
      const request = baseRequest({ partner: null });
      assert.equal(mapPayoutRequestForAdminDetail(request).earnerName, "Nepoznato");
    });
  });

  describe("mapPayoutRequestForAdminDetail", () => {
    it("returns null for a null request", () => {
      assert.equal(mapPayoutRequestForAdminDetail(null), null);
    });

    it("formats amount with an RSD suffix", () => {
      const request = baseRequest({ amount: 12500 });
      assert.equal(mapPayoutRequestForAdminDetail(request).iznos, "12500 RSD");
    });
  });
});
