import eventEmitter from "../event.emitter.js";
import * as emailService from "../../services/email.service.js";
import * as orderService from "../../services/order.service.js";
import { translateStatus as translatePayoutStatus } from "../../mappers/payout-request.mapper.js";
import { logError } from "../../utils/logger.util.js";

/**
 * This module's only job is registering `eventEmitter.on(...)` handlers - importing it
 * once (see server.js) is enough, nothing needs to be called. Split out from
 * event.emitter.js itself so the emitter stays a dumb, dependency-free singleton that
 * every service can import without pulling in email/order/etc. services transitively.
 *
 * Every handler is wrapped in `safe()`: by the time any of these events fire, the
 * action they're reacting to (checkout, registration, password reset...) has already
 * succeeded and already returned a response to the user. A failed notification email
 * must never surface as a 500 to someone who successfully placed an order - it gets
 * logged instead.
 */
function safe(eventName, handler) {
  return async (payload) => {
    try {
      await handler(payload);
    } catch (error) {
      logError(`[email listener] Failed handling "${eventName}"`, error, { payload });
    }
  };
}

// ==================== ACCOUNT ====================

eventEmitter.on(
  "user:registered",
  safe("user:registered", async ({ email, firstName, confirmToken }) => {
    // Google sign-ins emit this too but with no confirmToken - their email is already
    // verified by Google, so there's nothing to confirm and nothing to send.
    if (!confirmToken) return;
    await emailService.sendAccountConfirmationEmail({ email, firstName }, confirmToken);
  })
);

eventEmitter.on(
  "user:confirmation_resent",
  safe("user:confirmation_resent", async ({ email, firstName, confirmToken }) => {
    await emailService.sendAccountConfirmationEmail({ email, firstName }, confirmToken);
  })
);

eventEmitter.on(
  "user:password_reset_requested",
  safe("user:password_reset_requested", async ({ email, firstName, resetToken }) => {
    await emailService.sendPasswordResetEmail({ email, firstName }, resetToken);
  })
);

eventEmitter.on(
  "user:password_changed",
  safe("user:password_changed", async ({ email, firstName }) => {
    await emailService.sendPasswordChangedEmail({ email, firstName });
  })
);

eventEmitter.on(
  "user:deactivated",
  safe("user:deactivated", async ({ email, firstName }) => {
    await emailService.sendAccountDeactivatedEmail({ email, firstName });
  })
);

// user:confirmed fires when the confirmation link is actually clicked - the
// confirmation email itself was already sent on user:registered, and there's no
// "welcome, you're verified" email defined, so intentionally no listener here.

eventEmitter.on(
  "user:guest_created",
  safe("user:guest_created", async ({ email, firstName, resetToken }) => {
    await emailService.sendClaimAccountEmail({ email, firstName }, resetToken);
  })
);

// ==================== ORDERS ====================

eventEmitter.on(
  "temporary-order:created",
  safe("temporary-order:created", async ({ temporaryOrderId, email, firstName, verificationToken, tokenExpiration }) => {
    await emailService.sendOrderConfirmationRequestEmail({ email, firstName }, { temporaryOrderId, verificationToken, tokenExpiration });
  })
);

eventEmitter.on(
  "order:confirmed",
  safe("order:confirmed", async ({ orderId, email, firstName }) => {
    // admin role bypasses the usual requester ownership check - trusted,
    // system-triggered read, not a user request
    const order = await orderService.getOrderById(orderId, null, "admin");
    await emailService.sendOrderReceivedEmail({ email, firstName }, order);
    await emailService.notifyAdminNewOrder(order);
  })
);

eventEmitter.on(
  "order:status_changed",
  safe("order:status_changed", async ({ orderId, status }) => {
    const order = await orderService.getOrderById(orderId, null, "admin");
    const email = order.korisnik?.email;
    const firstName = order.korisnik?.ime;

    if (status === "cancelled" && order.otkazaoRaw === "user") {
      await emailService.notifyAdminOrderCancelled(order);
    }

    if (!email) return;

    // "pending" is only reachable by an admin re-opening a cancelled order - not
    // worth a customer-facing email of its own, falls through to the generic template
    await emailService.sendOrderStatusUpdateEmail({ email, firstName }, order, order.status);
  })
);

// ==================== MARKETING ====================

eventEmitter.on(
  "contact:created",
  safe("contact:created", async (contact) => {
    await emailService.notifyAdminNewContact(contact);
  })
);

eventEmitter.on(
  "testimonial:submitted",
  safe("testimonial:submitted", async (testimonial) => {
    await emailService.notifyAdminNewTestimonial(testimonial);
  })
);

eventEmitter.on(
  "newsletter:subscribed",
  safe("newsletter:subscribed", async ({ email, unsubscribeToken }) => {
    await emailService.sendNewsletterWelcomeEmail({ email }, unsubscribeToken);
  })
);

// ==================== PARTNER PAYOUTS ====================

eventEmitter.on(
  "payout:status_changed",
  safe("payout:status_changed", async ({ payoutRequest, status }) => {
    const user = payoutRequest.partner?.userId;
    if (!user?.email) return;

    await emailService.sendPayoutStatusUpdateEmail(
      { email: user.email, firstName: user.firstName },
      payoutRequest,
      translatePayoutStatus(status)
    );
  })
);

export default eventEmitter;
