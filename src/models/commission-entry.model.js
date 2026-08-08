import { Schema, model } from "mongoose";

/**
 * Simplified from the estetik_lab original: that version supported two earner
 * types (employee/partner) and three source types (appointment/order/package_purchase)
 * since staff could earn commission on their own work as well as partners on
 * referrals. This shop has no staff-performed services, so a commission entry is
 * always a partner earning a cut of a referred order - no earnerType/sourceType
 * discriminators needed anymore.
 */
const CommissionEntrySchema = new Schema(
  {
    partner: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
      index: true,
    },

    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    // the value the commission was calculated against - the discounted order total
    baseValue: {
      type: Number,
      required: true,
      min: 0,
    },
    rate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "earned", "reversed"],
      default: "pending",
      index: true,
    },
    earnedAt: { type: Date, default: null },
    reversedAt: { type: Date, default: null },
    reversalReason: { type: String, trim: true },
  },
  { timestamps: true }
);

CommissionEntrySchema.index({ partner: 1, status: 1 });
CommissionEntrySchema.index({ order: 1 });

export default model("CommissionEntry", CommissionEntrySchema);
