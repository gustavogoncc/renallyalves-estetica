const analyticsId = window.RENALLY_CONFIG?.ga4MeasurementId?.trim() || "";

if (/^G-[A-Z0-9]+$/i.test(analyticsId)) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", analyticsId);

  const analyticsScript = document.createElement("script");
  analyticsScript.async = true;
  analyticsScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`;
  document.head.append(analyticsScript);
}

window.renallyTrack = (eventName, parameters = {}, options = {}) => {
  const detail = { eventName, parameters };
  window.dispatchEvent(new CustomEvent("renally:analytics", { detail }));
  if (typeof window.gtag === "function") window.gtag("event", eventName, { ...parameters, transport_type: "beacon", ...options });
};

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="agendamento.html"]');
  if (!link) return;

  const combo = new URL(link.href).searchParams.get("combo");
  const eventName = combo ? "combo_booking_open" : "booking_page_open";
  const parameters = {
    entry_point: link.closest(".combo-card") ? "combo_card" : link.closest(".site-header") ? "header" : "landing_cta",
    ...(combo ? { item_id: combo } : {}),
  };
  if (typeof window.gtag === "function") {
    event.preventDefault();
    let navigated = false;
    const continueNavigation = () => {
      if (navigated) return;
      navigated = true;
      window.location.assign(link.href);
    };
    window.renallyTrack(eventName, parameters, { event_callback: continueNavigation, event_timeout: 500 });
    window.setTimeout(continueNavigation, 650);
  } else {
    window.renallyTrack(eventName, parameters);
  }
});
