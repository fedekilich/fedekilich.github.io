// Todo el trabajo — catálogo completo con filtro por tag.
//
// Los casos guardan ids de tag; los nombres visibles salen del catálogo
// (data/tags.json), así que cambian con el idioma sin tocar los casos.

import { t } from "../../data/i18n.js";
import { initSite, getLang, onLangChange, loadCases, loadTags, tagLabel, cargaFallida, avisoDeCarga } from "./site.js";
import { caseCard, el } from "./ui.js";

const filtersEl = document.getElementById("filters");
const gridEl = document.getElementById("all-cases");
const emptyEl = document.getElementById("all-empty");
const countEl = document.getElementById("all-count");

let cases = [];
/** Catálogo completo, en su orden: manda el orden de los filtros. */
let catalog = [];
/* El filtro elegido viaja en la dirección (?tag=id): se puede compartir y
   sobrevive a volver desde un caso. Un id que no existe cae en "Todos". */
let activeTag = new URLSearchParams(location.search).get("tag");
/** Botones vivos: se crean una sola vez para no perder el foco al filtrar. */
let buttons = [];

/** Ids del catálogo con al menos un caso, en el orden del catálogo. */
function usedTags() {
  const enUso = new Set(cases.flatMap((kase) => kase.tags || []));
  return catalog.filter((tag) => enUso.has(tag.id)).map((tag) => tag.id);
}

function buildFilters() {
  const makeButton = (tag) => {
    const button = el("button", "filter");
    button.type = "button";
    button.addEventListener("click", () => {
      activeTag = tag;
      syncFilters();
      syncUrl();
      renderGrid(true);
    });
    return { button, tag };
  };

  // El primero es "Todos" (tag null); después, los del catálogo que se usan
  buttons = [makeButton(null), ...usedTags().map((id) => makeButton(id))];

  filtersEl.replaceChildren(...buttons.map(({ button }) => button));
  relabelFilters();
  syncFilters();
}

/** Los nombres de los filtros salen del catálogo: se repintan al cambiar idioma. */
function relabelFilters() {
  const lang = getLang();
  buttons.forEach(({ button, tag }) => {
    button.textContent = tag === null ? t("all.filterAll", lang) : tagLabel(tag, lang);
  });
}

function syncUrl() {
  const url = new URL(location.href);
  if (activeTag) url.searchParams.set("tag", activeTag);
  else url.searchParams.delete("tag");
  history.replaceState(null, "", url);
}

function syncFilters() {
  buttons.forEach(({ button, tag }) => {
    button.setAttribute("aria-pressed", String(activeTag === tag));
  });
}

/** `announce`: al elegir un filtro se avisa cuántos casos quedaron (no al cargar). */
function renderGrid(announce = false) {
  const lang = getLang();

  /* Un tag que ya no existe (un link viejo, un estado guardado) cae en
     "Todos", en vez de dejar la grilla vacía sin explicación. */
  if (activeTag && !usedTags().includes(activeTag)) {
    activeTag = null;
    syncFilters();
    syncUrl();
  }

  const visible = activeTag
    ? cases.filter((kase) => (kase.tags || []).includes(activeTag))
    : cases;

  // El número es el del caso en el catálogo, no su posición en la lista filtrada
  gridEl.replaceChildren(
    ...visible.map((kase) => caseCard(kase, { lang, index: cases.indexOf(kase), activeTag, level: 2 }))
  );
  emptyEl.hidden = visible.length > 0;
  countEl.textContent = announce
    ? visible.length === 1
      ? t("all.countOne", lang)
      : t("all.countMany", lang).replace("{n}", visible.length)
    : "";
}

function relabel() {
  // Con la carga fallida, el aviso se queda aunque cambie el idioma
  if (cargaFallida()) return;
  relabelFilters();
  renderGrid();
}

initSite();
onLangChange(relabel);

Promise.all([loadCases(), loadTags()]).then(([todos, catalogo]) => {
  // Si no llegaron los datos no hay filtros ni grilla: va el aviso para
  // reintentar, y no "No hay casos con ese tag", que no es lo que pasó
  if (cargaFallida()) {
    emptyEl.hidden = true;
    gridEl.replaceChildren(avisoDeCarga());
    return;
  }
  cases = todos;
  catalog = catalogo;
  buildFilters();
  // Entrada escalonada solo la primera vez (ver "Entrada de página" en base.css)
  gridEl.classList.add("is-entrando");
  renderGrid();
  [...gridEl.children].forEach((card, i) => card.style.setProperty("--i", Math.min(i, 8)));
  setTimeout(() => gridEl.classList.remove("is-entrando"), 2000);
});
