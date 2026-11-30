/**
 * Socket.IO — order rooms, role rooms, JWT auth.
 */
import { verifySocketToken } from "./socketAuth.js";
import mongoose from "mongoose";
import Ticket from "../models/ticket.js";
import Order from "../models/order.js";

let _io = null;

/** Whether this socket user may listen to updates for the order (public id, group id or _id) */
async function canJoinOrderRoom(user, ref) {
  const userId = String(user?.id || "");
  const role = String(user?.role || "");
  if (!userId) return false;
  if (role === "admin") return true;

  const clauses = [{ orderId: ref }, { checkoutGroupId: ref }];
  if (mongoose.Types.ObjectId.isValid(ref)) clauses.push({ _id: ref });
  const orders = await Order.find({ $or: clauses })
    .select("customer seller deliveryBoy workflowStatus")
    .limit(20)
    .lean();
  if (!orders.length) return false;

  const same = (value) => value != null && String(value) === userId;
  if (role === "customer" || role === "user") return orders.every((o) => same(o.customer));
  if (role === "seller") return orders.some((o) => same(o.seller));
  if (role === "delivery") {
    return orders.some(
      (o) => same(o.deliveryBoy) || (!o.deliveryBoy && o.workflowStatus === "DELIVERY_SEARCH"),
    );
  }
  return false;
}

const deliverySockets = new Map();

export const initSocket = (io) => {
  _io = io;

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.query?.token ||
      null;
    if (!token) {
      socket.user = null;
      return next();
    }
    const user = verifySocketToken(token);
    if (!user) {
      return next(new Error("Unauthorized"));
    }
    socket.user = user;
    next();
  });

  io.on("connection", (socket) => {
    const { id: userId, role } = socket.user || {};
    if (!userId) {
      return;
    }

    if (role === "delivery") {
      const dId = userId.toString();
      deliverySockets.set(dId, socket.id);
      socket.join("delivery:online");
      socket.join(`delivery:${dId}`);
    }
    if (role === "seller") {
      socket.join(`seller:${userId}`);
    }
    if (role === "customer" || role === "user") {
      socket.join(`customer:${userId}`);
    }
    if (role === "admin") {
      socket.join("admin:orders");
      socket.join("admin:support");
    }

    // Order rooms carry live status and rider location, so only the order's own
    // customer, seller, assigned rider (or a rider offered it) and admins may join
    socket.on("join_order", async (orderId) => {
      if (!orderId || typeof orderId !== "string") return;
      const ref = orderId.trim();
      if (!ref) return;
      try {
        if (await canJoinOrderRoom(socket.user, ref)) {
          socket.join(`order:${ref}`);
        }
      } catch {
        /* ignore: an unauthorised or unknown order simply isn't joined */
      }
    });

    socket.on("leave_order", (orderId) => {
      if (!orderId) return;
      socket.leave(`order:${orderId}`);
    });

    socket.on("join_ticket", async (ticketId) => {
      const raw = typeof ticketId === "string" ? ticketId.trim() : "";
      if (!raw || !mongoose.Types.ObjectId.isValid(raw)) return;

      if (socket.user?.role === "admin") {
        socket.join(`ticket:${raw}`);
        return;
      }

      try {
        const ticket = await Ticket.findById(raw).select("userId").lean();
        if (!ticket?.userId) return;
        if (ticket.userId.toString() !== userId.toString()) return;
        socket.join(`ticket:${raw}`);
      } catch {
        /* ignore */
      }
    });

    socket.on("leave_ticket", (ticketId) => {
      if (!ticketId) return;
      socket.leave(`ticket:${String(ticketId).trim()}`);
    });

    socket.on("register_delivery", (deliveryId) => {
      if (deliveryId && socket.user?.role === "delivery") {
        deliverySockets.set(deliveryId.toString(), socket.id);
      }
    });

    socket.on("disconnect", () => {
      for (const [id, sid] of deliverySockets.entries()) {
        if (sid === socket.id) {
          deliverySockets.delete(id);
          break;
        }
      }
    });
  });
};

export const getIO = () => {
  if (!_io) throw new Error("Socket.IO not initialized");
  return _io;
};

export const notifyDeliveryPartners = (orderData) => {
  if (!_io) return;
  _io.to("delivery:online").emit("new_order_packed", orderData);
};

export const broadcastMaintenanceStatus = (config) => {
  if (!_io) return;
  _io.emit("maintenance:status", config);
};
