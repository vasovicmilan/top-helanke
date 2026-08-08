import * as contactService from "../../../services/contact.service.js";
import * as userService from "../../../services/user.service.js";
import orderService from "../../../services/order.service.js";
import productService from "../../../services/product.service.js";
import payoutRequestService from "../../../services/payout-request.service.js";
import * as testimonialService from "../../../services/testimonial.service.js";
import * as newsletterService from "../../../services/news-letter.service.js";
import partnerService from "../../../services/partner.service.js";
import { prepareDashboardData } from "../../../presenters/admin/dashboard.presenter.js";
import { logError } from "../../../utils/logger.util.js";

function todayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export async function dashboard(req, res, next) {
  try {
    const { start: todayStart, end: todayEnd } = todayBounds();

    const [
      pendingOrders,
      todayOrders,
      contacts,
      users,
      outOfStockProducts,
      pendingPayoutRequests,
      pendingTestimonials,
      subscribers,
      activePartners,
      recentPendingOrders,
      recentContacts,
    ] = await Promise.all([
      orderService.findOrders({ role: "admin", filters: { status: "pending" }, limit: 1 }),
      orderService.findOrders({ role: "admin", filters: { dateFrom: todayStart, dateTo: todayEnd }, limit: 1 }),
      contactService.listContacts({ filters: { status: "new" }, limit: 1 }),
      userService.listUsers({ limit: 1 }),
      productService.listProducts({ filters: { inStock: false, isActive: true }, limit: 1 }),
      // "requested" is the initial, not-yet-reviewed state (see payout-request.model.js) -
      // these need an admin decision, same category as pending orders
      payoutRequestService.listPayoutRequests({ filters: { status: "requested" }, limit: 1 }),
      // submitted but not yet approved for public display
      testimonialService.listTestimonials({ filters: { status: "pending" }, limit: 1 }),
      newsletterService.listSubscribers({ limit: 1 }),
      partnerService.listPartners({ filters: { isActive: true }, limit: 1 }),
      orderService.findOrders({ role: "admin", filters: { status: "pending" }, limit: 5 }),
      contactService.listContacts({ filters: { status: "new" }, limit: 5 }),
    ]);

    const stats = {
      pendingOrders: pendingOrders.total,
      todayOrders: todayOrders.total,
      newContacts: contacts.total,
      totalUsers: users.total,
      outOfStockProducts: outOfStockProducts.total,
      pendingPayoutRequests: pendingPayoutRequests.total,
      pendingTestimonials: pendingTestimonials.total,
      newsletterSubscribers: subscribers.total,
      activePartners: activePartners.total,
    };

    const viewData = prepareDashboardData(stats, {
      orders: recentPendingOrders.data,
      contacts: recentContacts.data,
    });

    return res.render("admin/dashboard", {
      pageTitle: "Admin panel",
      pageDescription: "Pregled stanja sistema",
      data: viewData,
    });
  } catch (error) {
    logError("[dashboard] Greška pri učitavanju admin početne strane", error, { adminId: req.session?.user?.id });
    next(error);
  }
}

export default { dashboard };
