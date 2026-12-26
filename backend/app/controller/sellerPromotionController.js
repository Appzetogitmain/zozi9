import mongoose from "mongoose";
import handleResponse from "../utils/helper.js";
import Order from "../models/order.js";
import Product from "../models/product.js";
import Seller from "../models/seller.js";
import SellerPromotion from "../models/sellerPromotion.js";
import Notification from "../modules/notifications/notification.model.js";
import PushToken from "../modules/notifications/token.model.js";
import { deliverNotificationById } from "../modules/notifications/notification.worker.js";
import {
  NOTIFICATION_EVENTS,
  NOTIFICATION_ROLES,
  ROLE_TO_RECIPIENT_MODEL,
} from "../modules/notifications/notification.constants.js";
import logger from "../services/logger.js";

const TITLE_MAX = 50;
const MESSAGE_MAX = 200;
const WINDOW_MS = 24 * 60 * 60 * 1000;
const DELIVERY_CONCURRENCY = 10;
const LINK_TYPES = new Set(["offers", "product", "home"]);

const dailyLimit = () =>
  Math.max(1, parseInt(process.env.SELLER_PROMOTION_DAILY_LIMIT || "3", 10) || 3);

function frontendBaseUrl() {
  return String(process.env.FRONTEND_URL || process.env.WEB_APP_URL || "http://localhost:5173")
    .trim()
    .replace(/\/+$/, "");
}

function buildLink(linkType, productId) {
  const base = frontendBaseUrl();
  if (linkType === "product" && productId) return `${base}/product/${productId}`;
  if (linkType === "home") return `${base}/`;
  return `${base}/offers`;
}

/** Customers who have ordered from this seller (any status) */
async function getSellerCustomerIds(sellerId) {
  return Order.distinct("customer", { seller: new mongoose.Types.ObjectId(String(sellerId)) });
}

/** Of those customers, the ones who can actually get a push on a phone or browser */
async function getReachableCustomerIds(sellerId) {
  const customerIds = await getSellerCustomerIds(sellerId);
  if (!customerIds.length) return { customerCount: 0, reachableIds: [] };
  const reachableIds = await PushToken.distinct("userId", {
    role: NOTIFICATION_ROLES.CUSTOMER,
    isActive: true,
    userId: { $in: customerIds },
  });
  return { customerCount: customerIds.length, reachableIds };
}

async function sentInWindow(sellerId) {
  return SellerPromotion.countDocuments({
    seller: sellerId,
    status: { $ne: "failed" },
    createdAt: { $gte: new Date(Date.now() - WINDOW_MS) },
  });
}

async function runWithConcurrency(items, limit, worker) {
  const results = [];
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      try {
        await worker(items[index]);
        results[index] = true;
      } catch {
        results[index] = false;
      }
    }
  });
  await Promise.all(runners);
  return results;
}

/** Sends the push notifications after the request has returned, then records the outcome */
async function deliverPromotion(promotionId, notificationIds) {
  try {
    await runWithConcurrency(notificationIds, DELIVERY_CONCURRENCY, (id) => deliverNotificationById(id));
    // deliverNotificationById resolves even when a user has no working token, so count real sends
    const delivered = await Notification.countDocuments({ _id: { $in: notificationIds }, status: "sent" });
    const failed = notificationIds.length - delivered;
    let failureReason = "";
    if (failed > 0) {
      const [top] = await Notification.aggregate([
        { $match: { _id: { $in: notificationIds }, status: "failed" } },
        { $group: { _id: "$failureReason", n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 1 },
      ]);
      failureReason = String(top?._id || "");
      if (delivered === 0) {
        logger.warn("Seller promotion reached no one", { promotionId: String(promotionId), failureReason });
      }
    }
    await SellerPromotion.updateOne(
      { _id: promotionId },
      {
        $set: {
          status: delivered > 0 || notificationIds.length === 0 ? "sent" : "failed",
          delivered,
          failed,
          failureReason,
          completedAt: new Date(),
        },
      },
    );
  } catch (error) {
    logger.error("Seller promotion delivery failed", { promotionId: String(promotionId), message: error.message });
    await SellerPromotion.updateOne(
      { _id: promotionId },
      { $set: { status: "failed", completedAt: new Date() } },
    ).catch(() => {});
  }
}

/** GET /seller/promotions: audience size, today's remaining sends, and past sends */
export const getSellerPromotions = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const [{ customerCount, reachableIds }, used, history, seller] = await Promise.all([
      getReachableCustomerIds(sellerId),
      sentInWindow(sellerId),
      SellerPromotion.find({ seller: sellerId })
        .sort({ createdAt: -1 })
        .limit(30)
        .populate("product", "name mainImage")
        .lean(),
      Seller.findById(sellerId).select("shopName").lean(),
    ]);
    const limit = dailyLimit();
    return handleResponse(res, 200, "Promotions fetched", {
      shopName: String(seller?.shopName || "").trim(),
      audience: { customers: customerCount, reachable: reachableIds.length },
      limit: { perDay: limit, used, remaining: Math.max(0, limit - used) },
      history,
    });
  } catch (error) {
    return handleResponse(res, 500, error.message);
  }
};

/** POST /seller/promotions: send an offer notification to this seller's customers */
export const sendSellerPromotion = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const title = String(req.body?.title || "").trim();
    const message = String(req.body?.message || "").trim();
    const imageUrl = String(req.body?.imageUrl || "").trim();
    const linkType = LINK_TYPES.has(req.body?.linkType) ? req.body.linkType : "offers";
    const productId = String(req.body?.productId || "").trim();

    if (!title) return handleResponse(res, 400, "Title is required");
    if (!message) return handleResponse(res, 400, "Message is required");
    if (title.length > TITLE_MAX) {
      return handleResponse(res, 400, `Title must be ${TITLE_MAX} characters or less`);
    }
    if (message.length > MESSAGE_MAX) {
      return handleResponse(res, 400, `Message must be ${MESSAGE_MAX} characters or less`);
    }
    // Phones only show push images from a public https address. Local development stores
    // uploads at http://localhost, so plain http is accepted outside production.
    const isProduction = process.env.NODE_ENV === "production";
    const imagePattern = isProduction ? /^https:\/\/\S+$/i : /^https?:\/\/\S+$/i;
    if (imageUrl && !imagePattern.test(imageUrl)) {
      return handleResponse(
        res,
        400,
        isProduction
          ? "Image upload returned a non-secure (http) address. Set MEDIA_BASE_URL to your https domain, e.g. https://zozi9.com/uploads."
          : "Image upload failed. Please upload the image again.",
      );
    }

    let product = null;
    if (linkType === "product") {
      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return handleResponse(res, 400, "Choose a product to open");
      }
      product = await Product.findOne({ _id: productId, sellerId, status: "active" })
        .select("_id name")
        .lean();
      if (!product) {
        return handleResponse(res, 404, "Product not found in your active products");
      }
    }

    const limit = dailyLimit();
    const used = await sentInWindow(sellerId);
    if (used >= limit) {
      return handleResponse(
        res,
        429,
        `You can send ${limit} offer notification${limit === 1 ? "" : "s"} per 24 hours. Please try again later.`,
      );
    }

    const seller = await Seller.findById(sellerId).select("shopName").lean();
    const shopName = String(seller?.shopName || "").trim();
    const { reachableIds } = await getReachableCustomerIds(sellerId);
    if (!reachableIds.length) {
      return handleResponse(
        res,
        400,
        "None of your customers can receive notifications yet. Customers who ordered from you and allowed notifications will appear here.",
      );
    }

    const link = buildLink(linkType, product?._id);
    const promotion = await SellerPromotion.create({
      seller: sellerId,
      title,
      message,
      imageUrl,
      linkType,
      product: product?._id || null,
      link,
      targetedUsers: reachableIds.length,
    });

    // The shop name tells the customer who the offer is from
    const pushTitle = shopName ? `${shopName}: ${title}` : title;
    const promotionId = String(promotion._id);
    const docs = reachableIds.map((customerId) => ({
      userId: customerId,
      role: NOTIFICATION_ROLES.CUSTOMER,
      recipient: customerId,
      recipientModel: ROLE_TO_RECIPIENT_MODEL[NOTIFICATION_ROLES.CUSTOMER],
      type: NOTIFICATION_EVENTS.SELLER_PROMOTION,
      title: pushTitle,
      body: message,
      message,
      isRead: false,
      status: "pending",
      channel: "push",
      provider: "fcm",
      dedupeKey: `seller-promo:${promotionId}:${customerId}`,
      data: {
        eventType: NOTIFICATION_EVENTS.SELLER_PROMOTION,
        source: "seller_promotion",
        promotionId,
        sellerId: String(sellerId),
        shopName,
        ...(product ? { productId: String(product._id) } : {}),
        link,
        deepLink: link,
        imageUrl,
        // Each offer is its own notification on the phone instead of replacing the last one
        tag: `seller-promo-${promotionId}`,
      },
    }));

    const created = await Notification.insertMany(docs, { ordered: false });
    const notificationIds = created.map((doc) => doc._id);
    void deliverPromotion(promotion._id, notificationIds);

    return handleResponse(res, 201, `Sending to ${reachableIds.length} customers`, {
      promotion,
      targetedUsers: reachableIds.length,
      remaining: Math.max(0, limit - used - 1),
    });
  } catch (error) {
    return handleResponse(res, 500, error.message);
  }
};
