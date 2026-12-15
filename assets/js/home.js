// Home — grilla de casos destacados.
// La primera card ocupa el ancho completo, como en el diseño.

import { initSite, getLang, onLangChange, loadCases, featured, cargaFallida, avisoDeCarga } from "./site.js";
import { caseCard } from "./ui.js";

const grid = document.getElementById("featured-cases");

let cases = [];

function render() {
  // Con la carga fallida, el aviso se queda aunque cambie el idioma
  if (!grid || cargaFallida()) return;
  const lang = getLang();

  grid.replaceChildren(
    ...cases.map((kase, index) =>
      caseCard(kase, {
        lang,
        // Los dos primeros ocupan todo el ancho; los otros dos van en pareja
        aspect: index < 2 ? "21 / 9" : "16 / 10",
        span: index < 2 ? "1 / -1" : null
      })
    )
  );
}

initSite();
onLangChange(render);

loadCases().then((all) => {
  // Sin datos, la grilla queda vacía: en su lugar va el aviso para reintentar
  if (cargaFallida()) {
    grid?.replaceChildren(avisoDeCarga());
    return;
  }
  cases = featured(all);
  render();
});

// --- Hero: video de la masa -------------------------------------
// En el HTML va sin autoplay y con preload="none": así, con "reducir
// movimiento", queda el póster (igual al primer cuadro) y el video ni se
// descarga. Si no, se reproduce mientras el hero está en pantalla y se pausa
// cuando sale, para no gastar de más.
const heroVideo = document.querySelector(".hero__video");

if (heroVideo) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let enPantalla = true;

  const decidir = () => {
    if (reduce.matches || !enPantalla) {
      heroVideo.pause();
      return;
    }
    heroVideo.preload = "auto";
    heroVideo.play().catch(() => {});
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      // El navegador puede entregar varias lecturas juntas: vale la última,
      // no la primera, que puede estar vencida.
      enPantalla = entries[entries.length - 1].isIntersecting;
      decidir();
    }, { threshold: 0.05 }).observe(heroVideo);
  } else {
    decidir();
  }
  reduce.addEventListener("change", decidir);

  // La masa se ve a través de un canvas, ya mezclada con el fondo.
  // Cuando lo decodifica la placa de video, algunos sistemas (macOS 26.7.3,
  // en Chrome y Safari) dibujan el video aparte: sin la mezcla `screen` y con
  // el negro corrido a gris, y queda un recuadro alrededor de la masa. Y aun
  // en un canvas, la mezcla `screen` del CSS se calcula ahí de una forma que
  // agranda los tonos casi negros: el borde tenue del resplandor sale verdoso
  // y manchado. Por eso la mezcla la hace el canvas, con cuentas exactas: pinta
  // el color de fondo de la página y encima la masa en modo `screen`. Al
  // navegador le llega la imagen terminada y no tiene nada que fundir.
  // Sin requestVideoFrameCallback queda el video tal cual, con la mezcla CSS.
  if ("requestVideoFrameCallback" in HTMLVideoElement.prototype) {
    const media = heroVideo.closest(".hero__media");
    const fondo = getComputedStyle(document.body).backgroundColor;
    let lienzo = null;
    let ctx = null;
    let intensidad = 1;
    const medir = () => {
      // En el celular la masa va más tenue (--masa-intensidad en home.css)
      intensidad = parseFloat(getComputedStyle(heroVideo).getPropertyValue("--masa-intensidad")) || 1;
    };

    const pintar = (fuente, ancho, alto) => {
      if (!lienzo) {
        medir();
        window.addEventListener("resize", medir, { passive: true });
        lienzo = document.createElement("canvas");
        lienzo.className = "hero__video hero__video--lienzo";
        lienzo.setAttribute("aria-hidden", "true");
        ctx = lienzo.getContext("2d", { alpha: false });
        heroVideo.after(lienzo);
        heroVideo.classList.add("hero__video--fuente");
        media.classList.add("hero__media--lienzo");
      }
      if (lienzo.width !== ancho) {
        lienzo.width = ancho;
        lienzo.height = alto;
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = fondo;
      ctx.fillRect(0, 0, ancho, alto);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = intensidad;
      ctx.drawImage(fuente, 0, 0, ancho, alto);
    };

    // Primero el póster (el mismo primer cuadro): es lo que queda con
    // "reducir movimiento" y lo que se ve mientras carga el video.
    const poster = new Image();
    poster.onload = () => {
      if (heroVideo.readyState < 2) pintar(poster, poster.naturalWidth, poster.naturalHeight);
    };
    poster.src = heroVideo.poster;

    const cuadro = () => {
      pintar(heroVideo, heroVideo.videoWidth, heroVideo.videoHeight);
      heroVideo.requestVideoFrameCallback(cuadro);
    };
    heroVideo.requestVideoFrameCallback(cuadro);
  }
}
