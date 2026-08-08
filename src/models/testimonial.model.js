import { Schema, model } from "mongoose";
import ImageSchema from "./schemas/image.schema.js";

const TestimonialSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    // optional link to the account that submitted it, if they were logged in
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // optional link to which product the review is about - whichever detail
    // page the form was submitted from sets this
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    image: ImageSchema,

    // every testimonial starts pending and requires admin approval before it's public -
    // prevents spam/abuse from showing up on the site immediately
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

TestimonialSchema.index({ status: 1, isFeatured: 1 });
TestimonialSchema.index({ product: 1 });

export default model("Testimonial", TestimonialSchema);