// Piezas de DOM que comparten varias páginas.

import { t, pick } from "../../data/i18n.js";
import { VARIANTES, MEDIDAS } from "../../data/variantes.js";
import { tagLabel } from "./site.js";

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/**
 * Bloque de media todavía sin material real.
 * `name` imprime el título del caso dentro del placeholder (como en el diseño).
 */
export function mediaPlaceholder({ className = "", name = "", label, icon = "" }) {
  const box = el("div", `media-ph ${className}`.trim());
  const inner = el("div", "media-ph__inner");
  const caption = el("span", "media-ph__label");

  if (icon) {
    const mark = el("span", "media-ph__icon", icon);
    mark.setAttribute("aria-hidden", "true");
    caption.append(mark);
  }
  if (name) caption.append(el("strong", "media-ph__name", name));
  caption.append(document.createTextNode(label));

  inner.append(caption);
  box.append(inner);
  return box;
}

// "auto" primero: Chrome mide el lugar real de cada imagen diferida (una
// miniatura en una grilla de tres pide la copia de 600). Los navegadores que
// no lo entienden lo saltean y usan lo que sigue.
// En el teléfono las piezas van con margen: sin ese 90 % los más grandes
// (430 px a triple densidad) pedirían la original
export const SIZES_FULL = "auto, (max-width: 767px) 90vw, 100vw";
// Cards en grilla: una columna en el teléfono, dos en medianas, tres en grandes
export const SIZES_CARD = "auto, (max-width: 767px) 90vw, (max-width: 1150px) 50vw, 33vw";

/**
 * Pone la fuente de una imagen. Si tiene copias livianas
 * (tools/generar-imagenes.py, de 600 y 1200 px) se ofrecen todas y el navegador elige según el
 * ancho y la densidad de la pantalla. `data-full` guarda la original para
 * ampliarla. `sizes` dice cuánto lugar ocupa la imagen en la página.
 */
export function setSource(img, src, sizes = SIZES_FULL) {
  // Reserva la proporción antes de que cargue (ver img[data-ar] en base.css).
  // Va como variable y no como width/height para no pisar ningún layout.
  const size = MEDIDAS[src];
  if (size) {
    img.dataset.ar = "";
    img.style.setProperty("--img-ar", `${size[0]} / ${size[1]}`);
  }
  const variantes = VARIANTES[src];
  if (variantes) {
    const [width, ...copias] = variantes;
    const light = (ancho) => src.replace(/\.\w+$/, `-${ancho}.webp`);
    img.sizes = sizes;
    img.srcset = [...copias.map((ancho) => `${light(ancho)} ${ancho}w`), `${src} ${width}w`].join(", ");
    img.dataset.full = src;
  }
  img.src = src;
}

/**
 * Portada real de un caso. Usa el mismo marco que el placeholder (misma clase
 * `media-ph`), así hereda las proporciones y el hover que ya define el CSS de
 * cada contexto: 4/3 en las cards, 21/9 arriba del detalle.
 */
export function mediaCover({ src, alt = "", className = "", focus = "", sizes }) {
  const box = el("div", `media-ph media-ph--foto ${className}`.trim());
  const img = document.createElement("img");
  img.className = "media-ph__img";
  setSource(img, src, sizes);
  img.alt = alt;
  // La portada se recorta al cuadro de la card: `coverFocus` elige qué parte
  // se conserva cuando la proporción no coincide (por defecto, el centro).
  if (focus) img.style.objectPosition = focus;
  img.loading = "lazy";
  img.decoding = "async";
  box.append(img);
  return box;
}

/** Media real de un caso (imagen o video), según PRD §4. */
export function mediaItem(entry, lang) {
  if (entry.type === "video") {
    const video = el("figure", "detail__media");
    const player = document.createElement("video");
    player.src = entry.src;
    player.controls = true;
    player.preload = "metadata";
    if (entry.poster) player.poster = entry.poster;
    video.append(player);
    return video;
  }

  const figure = el("figure", "detail__media");
  const img = document.createElement("img");
  setSource(img, entry.src);
  img.alt = pick(entry.alt, lang);
  img.loading = "lazy";
  img.decoding = "async";
  figure.append(img);
  return figure;
}

/* `tags` son ids del catálogo. Un id que el catálogo no conoce se saltea,
   para que no quede una etiqueta vacía colgada. */
export function tagList(tags, lang) {
  const list = el("ul", "tag-list");
  tags.forEach((id) => {
    const label = tagLabel(id, lang);
    if (label) list.append(el("li", "tag", label));
  });
  return list;
}

/**
 * Card de caso, compartida por Home y All Works. `index` es el número del
 * caso en el catálogo: la Home no lo pasa, porque muestra una selección y los
 * números saltearían.
 * `aspect` define la proporción del placeholder; `span` permite que una card
 * ocupe el ancho completo de la grilla (la primera de Home). `activeTag` es el
 * filtro elegido en All Work: va primero entre las etiquetas, porque la card
 * solo muestra tres y sin esto aparecía sin la etiqueta por la que se la filtró.
 */
export function caseCard(kase, { lang, index, aspect = "4 / 3", span = null, activeTag = null, level = 3 }) {
  const title = pick(kase.title, lang);

  const card = el("a", "case-card");
  // Cada caso tiene su página (tools/generar-casos.py), con su vista previa al compartir
  card.href = `work/${encodeURIComponent(kase.id)}/`;
  if (span) card.style.gridColumn = span;

  const media = kase.coverImage
    ? mediaCover({
        src: kase.coverImage,
        // Vacío a propósito: el título ya está en el enlace y el lector de
        // pantalla lo leía dos veces
        alt: "",
        className: "case-card__media",
        focus: kase.coverFocus,
        // La card que ocupa la grilla entera pide la imagen a todo el ancho
        sizes: span ? SIZES_FULL : SIZES_CARD
      })
    : mediaPlaceholder({
        className: "case-card__media",
        name: title,
        label: t("media.imagePending", lang)
      });
  media.style.aspectRatio = aspect;

  const meta = el("div", "case-card__meta");
  const info = el("div");

  info.append(el(`h${level}`, "case-card__title", title));

  const oneLiner = pick(kase.oneLiner, lang);
  if (oneLiner) info.append(el("p", "case-card__line", oneLiner));

  const all = kase.tags || [];
  const tags = (all.includes(activeTag) ? [activeTag, ...all.filter((id) => id !== activeTag)] : all).slice(0, 3);
  if (tags.length) info.append(tagList(tags, lang));

  // Sin `index` (la Home) no lleva número: solo el catálogo completo numera
  meta.append(info);
  if (index != null) meta.append(el("span", "case-card__index", String(index + 1).padStart(2, "0")));
  card.append(media, meta);
  return card;
}
