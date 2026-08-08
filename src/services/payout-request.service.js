import eventEmitter from "../events/event.emitter.js";
import payoutRepo from "../repositories/payout-request.repository.js";
import commissionService from "./commission.service.js";
import { mapPayoutRequestsForAdminList, mapPayoutRequestForAdminDetail } from "../mappers/payout-request.mapper.js";
import { notFound, badRequest } from "../utils/error.util.js";
import { logInfo } from "../utils/logger.util.js";

/**
 * The available (payable) balance for one partner: everything actually earned,
 * minus everything already paid out, minus anything currently requested/approved
 * but not yet paid (so the same money can't be requested twice while a first
 * request is still pending admin action).
 */
export async function getBalance(partnerId) {
  const [earned, reserved, paid] = await Promise.all([
    commissionService.getEarnedTotal(partnerId),
    payoutRepo.sumPendingRequestedAmount({ partner: partnerId }), // requested + approved, not yet paid
    payoutRepo.sumPaidAmount({ partner: partnerId }), // already paid out - permanently reduces the balance
  ]);

  return {
    earned,
    paid,
    reserved,
    available: Math.max(0, earned - paid - reserved),
  };
}

/**
 * The partner-initiated request path - validated against their own derived
 * balance so they can't request more than they've actually earned.
 */
export async function requestPayout(partnerId, amount) {
  if (!amount || amount <= 0) badRequest("Iznos mora biti veći od nule");

  const balance = await getBalance(partnerId);
  if (amount > balance.available) badRequest("Traženi iznos prevazilazi raspoloživo stanje");

  const created = await payoutRepo.createPayoutRequest({
    partner: partnerId,
    amount,
    status: "requested",
  });

  logInfo("Payout requested", { partnerId, amount });
  return created;
}

/**
 * The admin-initiated path - directly recording a payout that's about to happen
 * (or already has), skipping the "requested" step entirely. Still validated
 * against the balance - admin recording an amount they don't actually owe would
 * be a real bug worth catching, not something to silently allow.
 */
export async function recordPayoutByAdmin(partnerId, amount, adminNote = "") {
  if (!amount || amount <= 0) badRequest("Iznos mora biti veći od nule");

  const balance = await getBalance(partnerId);
  if (amount > balance.available) badRequest("Iznos prevazilazi raspoloživo stanje");

  const created = await payoutRepo.createPayoutRequest({
    partner: partnerId,
    amount,
    status: "paid",
    approvedAt: new Date(),
    paidAt: new Date(),
    adminNote,
  });

  logInfo("Payout recorded directly by admin", { partnerId, amount });
  return created;
}

export async function approvePayoutRequest(requestId, adminNote = "") {
  const request = await payoutRepo.findPayoutRequestById(requestId);
  if (!request) notFound("Zahtev za isplatu");
  if (request.status !== "requested") badRequest(`Zahtev je već u statusu "${request.status}"`);

  await payoutRepo.updatePayoutRequestById(requestId, { status: "approved", approvedAt: new Date(), adminNote });
  const updated = await payoutRepo.findPayoutRequestById(requestId);
  logInfo("Payout request approved", { requestId });
  eventEmitter.emit("payout:status_changed", { payoutRequest: updated, status: "approved" });
  return updated;
}

export async function markPayoutRequestPaid(requestId, adminNote = "") {
  const request = await payoutRepo.findPayoutRequestById(requestId);
  if (!request) notFound("Zahtev za isplatu");
  if (!["requested", "approved"].includes(request.status)) badRequest(`Zahtev je već u statusu "${request.status}"`);

  await payoutRepo.updatePayoutRequestById(requestId, { status: "paid", paidAt: new Date(), adminNote });
  const updated = await payoutRepo.findPayoutRequestById(requestId);
  logInfo("Payout request marked paid", { requestId });
  eventEmitter.emit("payout:status_changed", { payoutRequest: updated, status: "paid" });
  return updated;
}

export async function rejectPayoutRequest(requestId, adminNote = "") {
  const request = await payoutRepo.findPayoutRequestById(requestId);
  if (!request) notFound("Zahtev za isplatu");
  if (request.status === "paid") badRequest("Isplaćen zahtev se ne može odbiti");

  await payoutRepo.updatePayoutRequestById(requestId, { status: "rejected", rejectedAt: new Date(), adminNote });
  const updated = await payoutRepo.findPayoutRequestById(requestId);
  logInfo("Payout request rejected", { requestId });
  eventEmitter.emit("payout:status_changed", { payoutRequest: updated, status: "rejected" });
  return updated;
}

export async function listPayoutRequests({ limit = 20, page = 1, filters = {} } = {}) {
  const result = await payoutRepo.findPayoutRequests({ limit, page, filters });
  return { data: mapPayoutRequestsForAdminList(result.data), total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages };
}

export async function getPayoutRequestById(requestId) {
  const request = await payoutRepo.findPayoutRequestById(requestId);
  if (!request) notFound("Zahtev za isplatu");
  return mapPayoutRequestForAdminDetail(request);
}

/**
 * The partner's own payout request history - a clean minimal shape distinct from
 * listPayoutRequests (which returns the admin-display shape - redundant/awkward
 * for someone viewing their own requests - and doesn't include adminNote at all,
 * which is exactly the reason/context the partner needs to see when a request is
 * rejected or approved).
 */
export async function listPayoutRequestsForEarner({ partner = null, status = null, limit = 10, page = 1 } = {}) {
  const result = await payoutRepo.findPayoutRequests({ filters: { partner, status }, limit, page });
  return {
    data: result.data.map((r) => ({
      id: r._id.toString(),
      amount: r.amount,
      status: r.status,
      adminNote: r.adminNote || null,
      requestedAt: r.requestedAt || r.createdAt,
      approvedAt: r.approvedAt || null,
      paidAt: r.paidAt || null,
      rejectedAt: r.rejectedAt || null,
    })),
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
  };
}

export default {
  getBalance,
  requestPayout,
  recordPayoutByAdmin,
  approvePayoutRequest,
  markPayoutRequestPaid,
  rejectPayoutRequest,
  listPayoutRequests,
  listPayoutRequestsForEarner,
  getPayoutRequestById,
};
