export function buildCommissionEntryFilter({ partner = null, status = null, statusIn = null } = {}) {
  const filter = {};

  if (partner) filter.partner = partner;
  if (statusIn) filter.status = { $in: statusIn };
  else if (status) filter.status = status;

  return filter;
}
