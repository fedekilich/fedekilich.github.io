// Casos con escenas (en cases.json, "plantilla": "escenas"). El contenido ya
// viene en el HTML (tools/generar-casos.py); acá va lo que comparte con el resto
// del sitio: idioma, caso siguiente, visor y carga de imágenes. La animación de
// cada caso vive en assets/js/casos/<id>.js.

import { t, pick } from "../../data/i18n.js";
import { initSite, getLang, onLangChange, loadCases } from "./site.js";

const id = document.body.dataset.case;
const main = document.getElementById("main");
const lightbox = document.getElementById("lightbox");
const lightboxImg = lightbox.querySelector(".lb__img");
const tracks = [...main.querySelectorAll(".track")];
const zoomables = [...main.querySelectorAll(".track img")];

/* --- Idioma ----------------------------------------------------
   Se guarda el castellano de cada texto, alt y aria-label, y se busca su
   inglés en data/casos/<id>.json. Lo que no está queda en castellano. */

const textos = [];
const recorrido = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
while (recorrido.nextNode()) {
  const nodo = recorrido.currentNode;
  const es = nodo.data.trim();
  // La ficha y la navegación se traducen aparte (cases.json y data-i18n)
  if (!es || nodo.parentElement.closest(".detail__head, .detail__nav")) continue;
  const [antes, despues] = nodo.data.split(es);
  textos.push({ es, poner: (texto) => { nodo.data = antes + texto + despues; } });
}
main.querySelectorAll("img[alt], [data-scene] [aria-label]").forEach((nodo) => {
  const atributo = nodo.tagName === "IMG" ? "alt" : "aria-label";
  const es = nodo.getAttribute(atributo);
  if (es) textos.push({ es, poner: (texto) => nodo.setAttribute(atributo, texto) });
});

let ingles = {};
let casos = [];

function render() {
  const lang = getLang();
  textos.forEach(({ es, poner }) => poner(lang === "en" ? ingles[es] || es : es));
  zoomables.forEach((img) => img.setAttribute("aria-label", `${t("work.zoom", lang)}: ${img.alt}`));

  const indice = casos.findIndex((caso) => caso.id === id);
  if (indice === -1) return;
  const caso = casos[indice];
  const siguiente = casos[(indice + 1) % casos.length];
  document.title = `${pick(caso.title, lang)} - Fede Kilich`;
  document.getElementById("case-eyebrow").textContent = pick(caso.eyebrow, lang);
  document.getElementById("case-title").textContent = pick(caso.title, lang);
  document.getElementById("case-line").textContent = pick(caso.oneLiner, lang);
  document.querySelectorAll("#case-sheet > div").forEach((fila, i) => {
    fila.querySelector("dt").textContent = pick(caso.facts[i].label, lang);
    fila.querySelector("dd").textContent = pick(caso.facts[i].value, lang);
  });
  document.getElementById("case-next").href = `work/${encodeURIComponent(siguiente.id)}/`;
  document.getElementById("case-next-title").textContent = pick(siguiente.title, lang);
}

/* --- Visor: el mismo <dialog> de los demás casos --------------- */

let origen = null;

function ampliar(img) {
  origen = img;
  // Siempre la original, no la copia liviana
  lightboxImg.src = img.dataset.full || img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  document.documentElement.style.overflow = "hidden";
  lightbox.showModal();
}

main.addEventListener("click", (event) => {
  if (!event.target.closest(".track")) return;
  // En las pilas hay fotos transparentes por encima: cuenta la que se ve
  const img = document.elementsFromPoint(event.clientX, event.clientY)
    .find((nodo) => zoomables.includes(nodo) && getComputedStyle(nodo).opacity > 0.1);
  if (img) ampliar(img);
});
lightbox.addEventListener("click", () => lightbox.close());
lightbox.addEventListener("close", () => {
  lightboxImg.removeAttribute("src");
  document.documentElement.style.overflow = "";
  origen?.focus({ preventScroll: true });
  origen = null;
});

/* --- Teclado ---------------------------------------------------
   Cada imagen se puede enfocar y abrir con Enter o espacio. Como dentro de una
   escena fija la imagen puede no haber aparecido, al enfocarla con Tab se lleva
   el scroll al punto de la escena donde se ve. */

zoomables.forEach((img) => {
  img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    ampliar(img);
  });
});

function momento(img, track) {
  const pila = [...track.querySelectorAll(".pile img:not(.base)")];
  const i = pila.indexOf(img);
  if (track.dataset.scene === "uni") return i === -1 ? 0.1 : 0.22 + i * 0.14 + 0.14;
  if (track.dataset.scene === "man") return 0.12 + i * 0.11 + 0.14;
  if (track.dataset.scene === "pro") return img.closest(".zm") ? 0.9 : 0.04;
  if (track.dataset.scene === "rec") {
    const rail = track.querySelector(".rail");
    const recorre = rail.scrollWidth - innerWidth;
    const x = img.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    const centro = x + img.offsetWidth / 2 - innerWidth / 2;
    return 0.04 + 0.92 * Math.min(1, Math.max(0, centro / Math.max(1, recorre)));
  }
  return 0.96;
}

main.addEventListener("focusin", ({ target: img }) => {
  if (!zoomables.includes(img) || !img.matches(":focus-visible") || img === origen) return;
  const track = img.closest(".track");
  const stage = track.querySelector(".stage");
  // El navegador corre la escena por dentro para mostrar el foco: se deshace
  stage.scrollLeft = stage.scrollTop = 0;
  const fija = getComputedStyle(stage).position === "sticky";
  if (!fija || track.offsetHeight <= innerHeight) return;
  const inicio = track.getBoundingClientRect().top + scrollY;
  scrollTo({ top: inicio + momento(img, track) * (track.offsetHeight - innerHeight), behavior: "instant" });
});

/* --- Carga -----------------------------------------------------
   Las imágenes vienen diferidas, pero el navegador no cuenta las que están
   tapadas dentro de una escena. Se piden todas las de una escena cuando falta
   pantalla y media para llegar, así nada aparece tarde. */

const cerca = new IntersectionObserver((entradas) => {
  entradas.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
    cerca.unobserve(target);
  });
}, { rootMargin: "150% 0px" });
tracks.forEach((track) => cerca.observe(track));

/* --- Arranque -------------------------------------------------- */

initSite();
render();
onLangChange(render);

fetch(new URL(`../../data/casos/${id}.json`, import.meta.url))
  .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject(new Error(`HTTP ${respuesta.status}`))))
  .then((datos) => { ingles = datos.textos; render(); })
  .catch((error) => console.warn("[fk] No se pudo cargar el inglés de las escenas:", error.message));
loadCases().then((todos) => { casos = todos; render(); });
