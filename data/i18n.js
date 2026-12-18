// Acceso a los textos del sitio. Los strings viven en strings.js, que se genera
// desde contenido/textos.toml.

import { STRINGS } from "./strings.js";

export function t(key, lang) {
  return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.es[key] || key;
}

// Los campos sin traducir quedan vacíos en el archivo de contenido.
const vacio = (value) => typeof value !== "string" || value.trim() === "";

// Palabras con guion que no se pueden partir al final de una línea: el
// navegador corta después de un guion y quedaba "COVID-" arriba y "19" abajo.
// Se les suma un "word joiner" (U+2060), invisible y sin ancho, después del
// guion. Va acá y no en textos.toml para no esconder un carácter invisible
// en el archivo que se edita a mano.
const SIN_CORTE = /\b(COVID)-(19)\b|\b(italo)-(argentino)\b/gi;
const unir = (texto) => texto.replace(SIN_CORTE, (todo) => todo.replace("-", "-\u2060"));

// Devuelve el valor de un campo bilingüe ({ es, en }) o el string tal cual.
// Si falta el idioma pedido, cae al otro antes que mostrar nada.
export function pick(field, lang) {
  if (field == null) return "";
  if (typeof field === "string") return unir(field);

  const wanted = field[lang];
  if (!vacio(wanted)) return unir(wanted);

  const fallback = field.es || field.en || "";
  return vacio(fallback) ? "" : unir(fallback);
}
