// Contact — el email se copia al portapapeles, no abre un cliente de correo.

import { t } from "../../data/i18n.js";
import { initSite, getLang } from "./site.js";

const button = document.getElementById("copy-email");
const status = document.getElementById("copy-status");
const value = document.getElementById("email-value");
const announce = document.getElementById("copy-announce");

let hideTimer;

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      /* sin permiso: probamos el método viejo */
    }
  }

  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  } catch (error) {
    return false;
  }
}

async function handleCopy() {
  const email = value.textContent.trim();
  const copied = await copyToClipboard(email);

  // El diseño confirma siempre; acá distinguimos para no mentirle al usuario
  const message = t(copied ? "contact.copied" : "contact.copyFail", getLang());
  status.textContent = message;
  status.classList.add("is-shown");

  // Vaciar y volver a escribir: así una segunda copia también se anuncia.
  // El aviso va sin el "·" que separa visualmente.
  if (announce) {
    announce.textContent = "";
    setTimeout(() => {
      announce.textContent = message.replace(/^·\s*/, "");
    }, 50);
  }

  clearTimeout(hideTimer);
  // Se queda 2,2 s y se desvanece en otro 1,1 s: con 1,3 s alcanzaba a no leerse
  hideTimer = setTimeout(() => status.classList.remove("is-shown"), 2200);
}

initSite();

if (button && status && value) button.addEventListener("click", handleCopy);
