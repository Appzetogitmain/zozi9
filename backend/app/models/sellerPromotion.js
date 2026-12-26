import mongoose from "mongoose";

/** One offer notification a seller sent to their customers, with its delivery outcome. */
const sellerPromotionSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seller",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 50 },
    message: { type: String, required: true, trim: true, maxlength: 200 },
    imageUrl: { type: String, trim: true, default: "" },
    linkType: {
      type: String,
      enum: ["offers", "product", "home"],
      default: "offers",
    },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    link: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["sending", "sent", "failed"],
      default: "sending",
    },
    targetedUsers: { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    completedAt: { type: Date, default: null },
    // Most common delivery error when nobody received it (raw text, for admins/logs)
    failureReason: { type: String, default: "" },
  },
  { timestamps: true },
);

sellerPromotionSchema.index({ seller: 1, createdAt: -1 });

export default mongoose.models.SellerPromotion ||
  mongoose.model("SellerPromotion", sellerPromotionSchema);
