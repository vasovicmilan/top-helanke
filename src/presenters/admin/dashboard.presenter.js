/**
 * Stats are grouped into named sections rather than one flat row - as more of these
 * accumulate an ungrouped grid stops being scannable. "Zahteva pažnju" is
 * deliberately first and separate: every tile in it is something an admin needs to
 * actually act on (a decision pending), distinct from "Danas" (today's operational
 * snapshot) and "Pregled" (general state, not urgent).
 */
export function prepareDashboardData(stats, recent) {
  const sections = [
    {
      title: "Zahteva pažnju",
      tiles: [
        { label: "Porudžbine na čekanju", value: stats.pendingOrders, url: "/admin/porudzbine?status=pending", icon: "bi-box-seam" },
        { label: "Nove poruke", value: stats.newContacts, url: "/admin/kontakt?status=new", icon: "bi-envelope" },
        { label: "Zahtevi za isplatu", value: stats.pendingPayoutRequests, url: "/admin/isplate?status=requested", icon: "bi-cash-coin" },
        { label: "Testimonijali na čekanju", value: stats.pendingTestimonials, url: "/admin/testimoniali?status=pending", icon: "bi-chat-square-quote" },
        { label: "Proizvodi bez zaliha", value: stats.outOfStockProducts, url: "/admin/proizvodi?inStock=false", icon: "bi-exclamation-triangle" },
      ],
    },
    {
      title: "Danas",
      tiles: [
        { label: "Porudžbine danas", value: stats.todayOrders, url: "/admin/porudzbine", icon: "bi-calendar-day" },
      ],
    },
    {
      title: "Pregled",
      tiles: [
        { label: "Registrovani korisnici", value: stats.totalUsers, url: "/admin/korisnici", icon: "bi-people" },
        { label: "Aktivni partneri", value: stats.activePartners, url: "/admin/partneri?isActive=true", icon: "bi-person-badge" },
        { label: "Newsletter prijave", value: stats.newsletterSubscribers, url: "/admin/newsletter", icon: "bi-envelope-paper" },
      ],
    },
  ];

  // one tabbed panel instead of several always-expanded cards stacked down the page -
  // these are all "browse a short list, jump to one" activity feeds, which is exactly
  // what tabs are for; the stats above stay as plain always-visible sections since
  // those are single numbers meant to be scanned all at once, not browsed
  const activityTabs = [
    {
      id: "orders",
      label: "Porudžbine na čekanju",
      viewAllUrl: "/admin/porudzbine?status=pending",
      items: (recent.orders || []).map((o) => ({
        title: o.korisnik,
        subtitle: `${o.ukupnaCena} - ${o.datum}`,
        url: `/admin/porudzbine/detalji/${o.id}`,
      })),
      emptyText: "Nema porudžbina na čekanju.",
    },
    {
      id: "contacts",
      label: "Nove poruke",
      viewAllUrl: "/admin/kontakt?status=new",
      items: (recent.contacts || []).map((c) => ({
        title: c.imePrezime,
        subtitle: `${c.email} - ${c.datum}`,
        url: `/admin/kontakt/detalji/${c.id}`,
      })),
      emptyText: "Nema novih poruka.",
    },
  ];

  return {
    sections,
    activityTabs,
    breadcrumbs: [{ label: "Admin", url: null }],
  };
}

export default { prepareDashboardData };
