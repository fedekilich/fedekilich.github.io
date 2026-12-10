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
}
