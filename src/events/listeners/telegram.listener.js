import eventEmitter from "../event.emitter.js";
import * as telegramService from "../../services/telegram.service.js";
import * as orderService from "../../services/order.service.js";
import { translateStatus as translateOrderStatus } from "../../mappers/order.mapper.js";
import {
  buildNewContactMessage,
  buildNewTestimonialMessage,
  buildNewUserMessage,
  buildNewOrderMessage,
  buildOrderCancelledMessage,
  buildOrderStatusChangeMessage,
  buildStockAlertMessage,
} from "../../utils/telegram-message.util.js";
import { logError } from "../../utils/logger.util.js";

const BASE_URL = process.env.BASE_URL || "https://beautymedica.rs";

/**
 * Same shape and reasoning as email.listeners.js: this module's only job is
 * registering eventEmitter.on(...) handlers (imported once in server.js). The
 * message-building logic already existed in telegram-message.util.js and the raw
 * sender already existed in telegram.service.js.
 *
 * Every handler is wrapped in safe(): a failed Telegram alert must never surface as a
 * 500 to whoever triggered the underlying action (it's a side notification, not part
 * of the request/response cycle) - logged instead.
 */
function safe(eventName, handler) {
  return async (payload) => {
    try {
      await handler(payload);
    } catch (error) {
      logError(`[telegram listener] Failed handling "${eventName}"`, error, { payload });
    }
  };
}

// ==================== ORDERS ====================

// telegram-message.util.js's order builders expect a flat shape (firstName,
// lastName, email, items, total as a raw number) - the admin-mapped order
// (order.mapper.js) is nested/HTML-formatted for display in admin views instead.
// This adapts one into the other rather than duplicating a second order-shaping path.
function toFlatOrder(order) {
  const [firstName, ...rest] = (order.korisnik?.ime || "").split(" ");
  return {
    firstName,
    lastName: rest.join(" "),
    email: order.korisnik?.email,
    phone: order.korisnik?.telefon,
    items: (order.stavke || []).map((item) => `${item.naziv} (${item.varijanta}) x${item.kolicina}`),
    total: order.ukupnaCena,
    coupon: order.kupon,
    note: order.napomena,
    cancelledBy: order.otkazao || null,
    cancelReason: order.razlogOtkazivanja || null,
    adminUrl: order.id ? `${BASE_URL}/admin/porudzbine/detalji/${order.id}` : null,
  };
}

eventEmitter.on(
  "order:confirmed",
  safe("order:confirmed", async ({ orderId }) => {
    const order = await orderService.getOrderById(orderId, null, "admin");
    const text = buildNewOrderMessage(toFlatOrder(order));
    await telegramService.sendTelegramMessage("ORDERS", text);
  })
);

eventEmitter.on(
  "order:status_changed",
  safe("order:status_changed", async ({ orderId, status, previousStatus }) => {
    const order = await orderService.getOrderById(orderId, null, "admin");
    const flat = toFlatOrder(order);

    if (status === "cancelled") {
      await telegramService.sendTelegramMessage("ORDERS", buildOrderCancelledMessage(flat));
      return;
    }

    const text = buildOrderStatusChangeMessage(flat, translateOrderStatus(previousStatus), translateOrderStatus(status));
    await telegramService.sendTelegramMessage("ORDERS", text);
  })
);

// ==================== PRODUCTS ====================

eventEmitter.on(
  "product:out_of_stock",
  safe("product:out_of_stock", async ({ productId, productName, sku, variantLabel }) => {
    const text = buildStockAlertMessage({ productName, sku, variantLabel, stock: 0, isOutOfStock: true, adminUrl: `${BASE_URL}/admin/proizvodi/izmena/${productId}` });
    await telegramService.sendTelegramMessage("PRODUCTS", text);
  })
);

eventEmitter.on(
  "product:low_stock",
  safe("product:low_stock", async ({ productId, productName, sku, variantLabel, stock }) => {
    const text = buildStockAlertMessage({ productName, sku, variantLabel, stock, isOutOfStock: false, adminUrl: `${BASE_URL}/admin/proizvodi/izmena/${productId}` });
    await telegramService.sendTelegramMessage("PRODUCTS", text);
  })
);

// ==================== CONTACTS ====================

eventEmitter.on(
  "contact:created",
  safe("contact:created", async (contact) => {
    const text = buildNewContactMessage(contact);
    await telegramService.sendTelegramMessage("CONTACTS", text);
  })
);

// ==================== TESTIMONIALS ====================

eventEmitter.on(
  "testimonial:submitted",
  safe("testimonial:submitted", async (testimonial) => {
    const text = buildNewTestimonialMessage(testimonial);
    await telegramService.sendTelegramMessage("TESTIMONIALS", text);
  })
);

// ==================== USERS ====================

eventEmitter.on(
  "user:registered",
  safe("user:registered", async (user) => {
    const text = buildNewUserMessage(user);
    await telegramService.sendTelegramMessage("USERS", text);
  })
);

export default eventEmitter;
