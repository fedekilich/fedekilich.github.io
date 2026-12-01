// Estadísticas de uso con GoatCounter (sin cookies).
// Cuenta solo en producción: ni en local ni en el sitio de prueba.

// El código de la cuenta: la parte TUCODIGO de TUCODIGO.goatcounter.com.
// Vacío = estadísticas apagadas.
const CODE = "fedekilich";

// El sitio de prueba vive en el mismo dominio, bajo /fk-preview…
const isProduction =
  /^(www\.)?fedekilich\.com$/.test(location.hostname) &&
  !location.pathname.startsWith("/fk-preview");

// Clics de contacto: nombre del evento → qué se clickeó
const EVENTS = [
  ["contacto-email", "#copy-email"],
  ["contacto-whatsapp", 'a[href^="https://wa.me/"]'],
  ["contacto-linkedin", 'a[href*="linkedin.com/"]'],
];

function trackClick(event) {
  // auxclick: solo el botón del medio (abrir en otra pestaña)
  if (event.type === "auxclick" && event.button !== 1) return;

  const match = EVENTS.find(([, selector]) => event.target.closest(selector));
  // Si el script todavía no cargó o lo frenó un bloqueador, no pasa nada
  if (match) window.goatcounter?.count?.({ path: match[0], title: match[0], event: true });
}

export function initAnalytics() {
  if (!CODE || !isProduction) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  document.head.append(script);

  document.addEventListener("click", trackClick);
  document.addEventListener("auxclick", trackClick);
}
