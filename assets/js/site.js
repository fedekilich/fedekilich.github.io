// Estado de idioma compartido por todo el sitio.
// Los textos se marcan en el HTML con data-i18n / data-i18n-aria-label.

import { t, pick } from "../../data/i18n.js";
import { initAnalytics } from "./analytics.js";

const STORAGE_KEY = "fk-lang";
const listeners = new Set();

let lang = readStored();

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "es";
  } catch (e) {
    return "es";
  }
}

export function getLang() {
  return lang;
}

export function onLangChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function setLang(next) {
  const value = next === "en" ? "en" : "es";
  if (value === lang) return;
  lang = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch (e) {
    /* modo privado: el idioma vale solo para esta sesión */
  }
  applyStrings();
  listeners.forEach((callback) => callback(lang));
}

function applyStrings() {
  document.documentElement.lang = lang;

  // textContent reemplaza todo el contenido: marcar sólo elementos de texto.
  // Excepción: con data-i18n-marks, lo que en textos.toml va entre **dobles
  // asteriscos** se escribe como <strong> (nodos armados a mano, sin innerHTML).
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (el.hasAttribute("data-i18n-marks")) {
      el.replaceChildren(...t(el.dataset.i18n, lang).split("**").map((parte, i) => {
        if (i % 2 === 0) return document.createTextNode(parte);
        const fuerte = document.createElement("strong");
        fuerte.textContent = parte;
        return fuerte;
      }));
      return;
    }
    if (el.firstElementChild) {
      console.warn("[fk] data-i18n sobre un elemento con hijos:", el);
      return;
    }
    el.textContent = t(el.dataset.i18n, lang);
    // Quien duplica su texto en data-text (las copias del glitch de hover del
    // link a Lab) lo mantiene al día con el idioma.
    if (el.dataset.text !== undefined) el.dataset.text = el.textContent;
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel, lang));
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    el.setAttribute("alt", t(el.dataset.i18nAlt, lang));
  });

  // La meta description del head también se traduce
  document.querySelectorAll("[data-i18n-content]").forEach((el) => {
    el.setAttribute("content", t(el.dataset.i18nContent, lang));
  });

  document.querySelectorAll(".lang-toggle__opt").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.lang === lang);
  });
}

export function initSite() {
  document.querySelectorAll(".lang-toggle").forEach((button) => {
    button.addEventListener("click", () => setLang(lang === "es" ? "en" : "es"));
  });
  initMenu();
  applyStrings();
  // Safari en iPhone solo aplica :active si la página escucha toques
  document.addEventListener("touchstart", () => {}, { passive: true });
  medirHeader();
  initAnalytics();
}

/* Menú del celular (base.css, "Menú del celular"). Debajo de 768 px la
   navegación se pliega detrás de un botón y se abre a pantalla completa.
   Abierto: el foco queda adentro, Escape o el botón lo cierran, y elegir un
   link también. Si la pantalla pasa a ancho de escritorio, se cierra solo. */
function initMenu() {
  const header = document.querySelector(".site-header");
  const nav = header?.querySelector(".site-nav");
  if (!nav) return;
  const celular = window.matchMedia("(max-width: 767px)");

  nav.id ||= "site-nav";
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "menu-toggle";
  boton.setAttribute("aria-controls", nav.id);
  boton.setAttribute("aria-expanded", "false");
  boton.dataset.i18nAriaLabel = "nav.menu";
  const barras = document.createElement("span");
  barras.className = "menu-toggle__bars";
  barras.setAttribute("aria-hidden", "true");
  boton.append(barras);
  nav.before(boton);
  header.classList.add("has-menu");

  // Orden de la entrada escalonada
  [...nav.children].forEach((hijo, i) => hijo.style.setProperty("--i", i));

  const abierto = () => header.classList.contains("is-menu-open");
  const logo = header.querySelector(".wordmark");
  const enfocables = () => [logo, boton, ...nav.querySelectorAll("a, button")].filter(Boolean);

  const fijar = (abrir, { devolverFoco = false } = {}) => {
    header.classList.toggle("is-menu-open", abrir);
    document.documentElement.classList.toggle("menu-abierto", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
    if (abrir) nav.querySelector("a, button")?.focus();
    else if (devolverFoco) boton.focus();
  };

  boton.addEventListener("click", () => fijar(!abierto()));
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (abierto()) fijar(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (!abierto()) return;
    if (event.key === "Escape") {
      fijar(false, { devolverFoco: true });
      return;
    }
    if (event.key !== "Tab") return;
    // El foco da la vuelta dentro del menú en vez de irse a la página de atrás
    const lista = enfocables();
    const primero = lista[0];
    const ultimo = lista[lista.length - 1];
    if (event.shiftKey && document.activeElement === primero) {
      event.preventDefault();
      ultimo.focus();
    } else if (!event.shiftKey && document.activeElement === ultimo) {
      event.preventDefault();
      primero.focus();
    }
  });

  celular.addEventListener("change", () => {
    if (!celular.matches && abierto()) fijar(false);
  });
}

/* Alto real del header fijo, para el scroll-padding de base.css: cambia con
   el ancho (en el teléfono son dos filas) y con el tamaño de letra.
   Si el header pasa a ocupar más de un cuarto de la pantalla (texto agrandado
   en el teléfono), deja de quedar fijo: si no, tapaba un tercio del contenido. */
function medirHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const fijar = () => {
    const alto = header.offsetHeight;
    const suelto = alto > window.innerHeight * 0.25;
    header.classList.toggle("site-header--suelto", suelto);
    document.documentElement.style.setProperty("--header-alto", `${suelto ? 0 : Math.round(alto)}px`);
  };
  fijar();
  if ("ResizeObserver" in window) new ResizeObserver(fijar).observe(header);
  window.addEventListener("resize", fijar);
}

// Carga un JSON de data/ y devuelve la lista bajo `key`, ordenada por `order`.
// Requiere servidor HTTP: fetch no corre sobre file://.
async function loadList(file, key) {
  try {
    const response = await fetch(new URL(`../../data/${file}`, import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const list = Array.isArray(data[key]) ? data[key] : [];
    return [...list].sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    console.warn(`[fk] No se pudo cargar data/${file}:`, error.message);
    fallidos.add(file);
    return [];
  }
}

/* Archivos de datos que no llegaron. Una lista vacía no alcanza para saberlo:
   sin esto, una carga fallida se mostraba como "No hay casos con ese tag" o
   "No encontramos ese caso", que no es lo que pasó. */
const fallidos = new Set();

/** true si algún archivo de datos de la página no se pudo cargar. */
export function cargaFallida() {
  return fallidos.size > 0;
}

/** Aviso de carga fallida, con el armado de "No encontramos ese caso"
    (título centrado y botón) y un botón que recarga la página. Los textos
    llevan data-i18n, así que siguen al cambio de idioma. */
export function avisoDeCarga() {
  const caja = document.createElement("div");
  caja.className = "not-found load-error";
  caja.setAttribute("role", "alert");

  const titulo = document.createElement("p");
  titulo.className = "display not-found__title";
  titulo.dataset.i18n = "load.error";
  titulo.textContent = t("load.error", lang);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "btn-ghost";
  const etiqueta = document.createElement("span");
  etiqueta.dataset.i18n = "load.retry";
  etiqueta.textContent = t("load.retry", lang);
  const flecha = document.createElement("span");
  flecha.setAttribute("aria-hidden", "true");
  flecha.textContent = "↻";
  boton.append(etiqueta, flecha);
  boton.addEventListener("click", () => window.location.reload());

  caja.append(titulo, boton);
  return caja;
}

export const loadCases = () => loadList("cases.json", "cases");

/* Catálogo único de tags (data/tags.json): los casos guardan ids y el nombre
   visible sale de acá, en el idioma activo. Un id que no esté en el catálogo
   devuelve "" y el que lo pide lo descarta, así un tag viejo no rompe nada. */
let tagsById = new Map();

export const loadTags = () =>
  loadList("tags.json", "tags").then((list) => {
    tagsById = new Map(list.map((tag) => [tag.id, tag]));
    return list;
  });

export const tagLabel = (id, lang) => {
  const tag = tagsById.get(id);
  return tag ? pick(tag.label, lang) : "";
};

export const loadLabItems = () => loadList("lab.json", "items");
export const loadMilestones = () => loadList("timeline.json", "milestones");

export const featured = (cases) => cases.filter((kase) => kase.featured);

// Lee un parámetro de la query string (?case=gcba).
export function queryParam(name) {
  return new URLSearchParams(location.search).get(name);
}

// Dirección oficial de una página que depende de la query (caso o experimento).
// Siempre apunta al dominio, aunque se esté viendo en local o en el preview.
export function setCanonical(path) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.append(link);
  }
  link.href = `https://fedekilich.com/${path}`;
}
