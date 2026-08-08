import { describe, it } from "node:test";
import assert from "node:assert/strict";
import couponRepo from "../../../src/repositories/coupon.repository.js";
import * as couponService from "../../../src/services/coupon.service.js";
import { buildCoupon, id } from "../../helpers/factories.js";

describe("coupon.service", () => {
  describe("createCoupon", () => {
    it("uppercases the code before storing", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => null);
      let created;
      t.mock.method(couponRepo, "createCoupon", async (data) => {
        created = { ...data, _id: id() };
        return created;
      });
      t.mock.method(couponRepo, "findCouponById", async () => created);

      await couponService.createCoupon({ code: "dobrodosli10", discountType: "percentage", discountValue: 10, validUntil: new Date() });

      assert.equal(created.code, "DOBRODOSLI10");
    });

    it("rejects a duplicate code (case-insensitively, since codes are stored uppercase)", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ code: "DOBRODOSLI10" }));
      await assert.rejects(
        () => couponService.createCoupon({ code: "dobrodosli10", discountType: "percentage", discountValue: 10, validUntil: new Date() }),
        (err) => err.statusCode === 409
      );
    });
  });

  describe("validateCouponForOrder", () => {
    it("rejects a nonexistent code", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => null);
      await assert.rejects(
        () => couponService.validateCouponForOrder("NEPOSTOJI", { productIds: [id()], orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("rejects a deactivated coupon", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ isActive: false }));
      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("rejects a coupon that isn't valid yet", async (t) => {
      const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ validFrom: future }));
      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("rejects an expired coupon", async (t) => {
      const past = new Date(Date.now() - 24 * 60 * 60 * 1000);
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ validUntil: past }));
      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("rejects an order value below the coupon's minimum", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ minOrderValue: 5000 }));
      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("rejects when none of the cart's products are on the coupon's applicableProducts allowlist", async (t) => {
      const allowedProductId = id();
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ applicableProducts: [allowedProductId] }));
      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { productIds: [id()], orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("accepts when at least one cart product IS on the applicableProducts allowlist", async (t) => {
      const productId = id();
      t.mock.method(couponRepo, "findCouponByCode", async () =>
        buildCoupon({ applicableProducts: [productId], discountType: "fixed", discountValue: 500 })
      );
      const result = await couponService.validateCouponForOrder("KOD", { productIds: [id(), productId], orderValue: 3000 });
      assert.equal(result.discountAmount, 500);
    });

    it("rejects once the global maxUses cap is reached", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ maxUses: 5, usedCount: 5 }));
      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("rejects once a specific user has hit their personal maxUsesPerUser cap", async (t) => {
      const coupon = buildCoupon({ maxUsesPerUser: 1 });
      t.mock.method(couponRepo, "findCouponByCode", async () => coupon);
      t.mock.method(couponRepo, "countCouponUsagesByUser", async () => 1);

      await assert.rejects(
        () => couponService.validateCouponForOrder("KOD", { userId: id(), orderValue: 3000 }),
        (err) => err.statusCode === 400
      );
    });

    it("skips the per-user check entirely when userId is null (brand-new guest)", async (t) => {
      const coupon = buildCoupon({ maxUsesPerUser: 1, discountType: "fixed", discountValue: 300 });
      t.mock.method(couponRepo, "findCouponByCode", async () => coupon);
      const usageCheckMock = t.mock.method(couponRepo, "countCouponUsagesByUser", async () => 99);

      const result = await couponService.validateCouponForOrder("KOD", { userId: null, orderValue: 3000 });

      assert.equal(usageCheckMock.mock.calls.length, 0, "per-user usage should never be queried without a userId");
      assert.equal(result.discountAmount, 300);
    });

    it("computes a percentage discount correctly", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ discountType: "percentage", discountValue: 20 }));
      const result = await couponService.validateCouponForOrder("KOD", { orderValue: 1000 });
      assert.equal(result.discountAmount, 200);
    });

    it("never discounts more than the order's own value", async (t) => {
      t.mock.method(couponRepo, "findCouponByCode", async () => buildCoupon({ discountType: "fixed", discountValue: 5000 }));
      const result = await couponService.validateCouponForOrder("KOD", { orderValue: 2000 });
      assert.equal(result.discountAmount, 2000);
    });
  });
});

describe("redeemCoupon - order pass-through", () => {
  it("forwards orderId to the repository", async (t) => {
    const orderId = id();
    let forwarded;
    t.mock.method(couponRepo, "redeemCoupon", async (couponId, payload) => {
      forwarded = payload;
      return {};
    });

    await couponService.redeemCoupon(id(), { userId: id(), orderId, discountAmount: 500 });

    assert.equal(forwarded.orderId, orderId);
  });
});
