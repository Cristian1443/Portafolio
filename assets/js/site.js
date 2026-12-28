/**
 * Comportamiento compartido por todas las páginas: encabezado, barra y mapa del celular,
 * entradas al hacer scroll y diagrama del recorrido de una petición. Sin dependencias.
 */
(function () {
  "use strict";

  const body = document.body;

  /* ---------- Encabezado: toma fondo cuando hay contenido debajo ---------- */
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      // Con recorrido, lo que cuenta es cuánto se ha bajado dentro del lugar actual
      const J = window.journey;
      const y = J && J.enabled ? (J.f === 0 ? window.scrollY - J.startOf(J.a) : 0) : window.scrollY;
      body.classList.toggle("scrolled", y > 24);
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Celular y tablet: barra al alcance del pulgar y mapa de lugares ----------
     La barra dice en qué lugar estás, abre el mapa y lleva al siguiente. En las páginas
     interiores solo abre el mapa. El recorrido (journey.js) avisa con "place-change". */
  const PLACES = [
    ["hero", "Inicio"], ["about", "Sobre mí"], ["resume", "Experiencia"], ["portfolio", "Proyectos"],
    ["offline", "Sin conexión"], ["archive", "Archivo"], ["skills", "Habilidades"], ["practices", "Cómo construyo"],
    ["services", "Servicios"], ["testimonials", "Referencias"], ["blog", "Blog"], ["contact", "Contacto"]
  ];
  const WHATSAPP = "https://wa.me/573006136656?text=Hola%20Cristian%2C%20me%20interesa%20hablar%20sobre%20un%20proyecto";

  (function thumbBar() {
    const home = !!document.getElementById("hero");
    const base = home ? "" : "index.html";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

    const bar = document.createElement("nav");
    bar.className = "thumb-bar";
    bar.setAttribute("aria-label", "Navegación rápida");
    bar.innerHTML =
      (home ? '<div class="thumb-track" aria-hidden="true">' + PLACES.map(function () { return "<span></span>"; }).join("") + "</div>" : "") +
      '<button type="button" class="thumb-place" aria-haspopup="dialog"><i class="bi bi-list" aria-hidden="true"></i><span>' +
      (home ? PLACES[0][1] : "Menú") + "</span></button>" +
      '<a class="btn btn-main thumb-contact" href="' + base + '#contact">Contactar</a>' +
      (home ? '<a class="round-btn thumb-next" href="#about"><i class="bi bi-arrow-down" aria-hidden="true"></i></a>' : "");
    document.body.appendChild(bar);

    const sheet = document.createElement("dialog");
    sheet.className = "sheet";
    sheet.setAttribute("aria-labelledby", "sheet-title");
    sheet.innerHTML =
      '<div class="sheet-head"><h2 id="sheet-title">¿A dónde vamos?</h2>' +
      '<button type="button" class="round-btn sheet-close" aria-label="Cerrar"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>' +
      '<div class="sheet-body"><ul class="sheet-places">' +
      PLACES.map(function (p) { return '<li><a href="' + base + "#" + p[0] + '">' + p[1] + "</a></li>"; }).join("") +
      '</ul><div class="sheet-actions"><a class="btn btn-soft" href="assets/pdf/software.pdf" download="Cristian_Reyes_CV.pdf">Descargar CV</a>' +
      '<a class="btn btn-soft" href="' + WHATSAPP + '" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp</a></div></div>';
    document.body.appendChild(sheet);

    const placeBtn = bar.querySelector(".thumb-place");
    const label = placeBtn.querySelector("span");
    const next = bar.querySelector(".thumb-next");
    const contact = bar.querySelector(".thumb-contact");
    const track = bar.querySelectorAll(".thumb-track span");
    const links = sheet.querySelectorAll(".sheet-places a");

    /* ---- dónde estás ---- */
    function setPlace(i) {
      const following = i < PLACES.length - 1 ? i + 1 : 0;
      label.textContent = PLACES[i][1];
      placeBtn.setAttribute("aria-label", "Abrir el mapa. Estás en " + PLACES[i][1] + ", lugar " + (i + 1) + " de " + PLACES.length);
      next.href = "#" + PLACES[following][0];
      next.setAttribute("aria-label", (following ? "Ir a " : "Volver a ") + PLACES[following][1]);
      next.firstElementChild.className = "bi bi-arrow-" + (following ? "down" : "up");
      // En Contacto ya no hace falta llevar a Contacto: el botón abre WhatsApp
      contact.textContent = following ? "Contactar" : "WhatsApp";
      contact.href = following ? "#contact" : WHATSAPP;
      contact.target = following ? "" : "_blank";
      contact.rel = following ? "" : "noopener";
      track.forEach(function (s, k) { s.className = k === i ? "here" : k < i ? "seen" : ""; });
      links.forEach(function (a, k) {
        if (k === i) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    if (home) {
      setPlace(0);
      window.addEventListener("place-change", function (e) { setPlace(e.detail.index); });
    }

    /* ---- la hoja sube desde abajo y se cierra arrastrándola, tocando fuera, con Esc o con «atrás» ---- */
    let closing = null;

    function open() {
      if (sheet.open) return;
      body.classList.add("dialog-open");
      sheet.showModal();
      if (!calm.matches) sheet.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 380, easing: EASE });
    }

    function finish() {
      closing = null;
      sheet.classList.remove("is-closing");
      sheet.style.transform = "";
      body.classList.remove("dialog-open");
      if (sheet.open) sheet.close();
    }

    function close(now, duration) {
      if (closing || !sheet.open) return;
      if (now || calm.matches) { finish(); return; }
      sheet.classList.add("is-closing");
      closing = sheet.animate([{ transform: sheet.style.transform || "none" }, { transform: "translateY(100%)" }],
        { duration: duration || 220, easing: EASE, fill: "forwards" });
      closing.onfinish = function () { const a = closing; finish(); a.cancel(); };
    }

    placeBtn.addEventListener("click", open);
    sheet.querySelector(".sheet-close").addEventListener("click", function () { close(); });
    sheet.addEventListener("cancel", function (e) { if (e.cancelable) { e.preventDefault(); close(); } });
    sheet.addEventListener("close", finish);
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet) close();
      else if (e.target.closest(".sheet-places a")) close(true);
    });

    const head = sheet.querySelector(".sheet-head");
    let drag = null;
    head.addEventListener("pointerdown", function (e) {
      if (drag || closing || e.target.closest("button")) return;
      drag = { id: e.pointerId, y: e.clientY, at: e.timeStamp, last: e.clientY, v: 0 };
      head.setPointerCapture(e.pointerId);
    });
    head.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      const dt = Math.max(e.timeStamp - drag.at, 1);
      drag.v = 0.6 * ((e.clientY - drag.last) / dt) + 0.4 * drag.v;
      drag.last = e.clientY;
      drag.at = e.timeStamp;
      const d = e.clientY - drag.y;
      sheet.style.transform = "translateY(" + (d > 0 ? d : d * 0.12) + "px)";
    });
    function drop(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag.last - drag.y;
      const v = e.timeStamp - drag.at > 90 ? 0 : drag.v; // se detuvo antes de soltar
      drag = null;
      if (e.type === "pointerup" && (v > 0.45 || (d > sheet.offsetHeight * 0.35 && v > -0.2))) { close(false, 180); return; }
      const from = sheet.style.transform;
      sheet.style.transform = "";
      if (from && !calm.matches) sheet.animate([{ transform: from }, { transform: "none" }], { duration: 320, easing: EASE });
    }
    head.addEventListener("pointerup", drop);
    head.addEventListener("pointercancel", drop);

    window.matchMedia("(min-width: 992px)").addEventListener("change", function (e) { if (e.matches) close(true); });

    // Con el teclado abierto la barra se aparta para no tapar lo que se escribe
    document.addEventListener("focusin", function (e) { body.classList.toggle("is-typing", !!e.target.closest("input, textarea")); });
    document.addEventListener("focusout", function () { body.classList.remove("is-typing"); });
  })();

  /* ---------- Revelado al hacer scroll ----------
     Cada elemento con [data-reveal] entra una vez (opacity + translateY).
     Al terminar se le quita el atributo, así no arrastra transition-delay
     a sus transiciones de hover o de pulsación. */
  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          el.classList.add("is-visible");
          const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
          setTimeout(function () {
            el.removeAttribute("data-reveal");
            el.classList.remove("is-visible");
            el.style.removeProperty("--reveal-delay");
          }, delay + 760);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
    : null;

  function initReveal(root) {
    const scope = root || document;

    // Los hijos de un grupo entran escalonados (60 ms, máximo 6 pasos)
    scope.querySelectorAll("[data-reveal-group]").forEach(function (group) {
      const variant = group.getAttribute("data-reveal-group");
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.setAttribute("data-reveal", variant);
        child.style.setProperty("--reveal-delay", Math.min(i, 6) * 60 + "ms");
      });
      group.removeAttribute("data-reveal-group");
    });

    scope.querySelectorAll("[data-reveal]").forEach(function (el) {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-visible");
    });
  }

  /* ---------- Recorrido de una petición: [[nombre, tecnología], ...] ---------- */
  window.renderFlow = function (steps) {
    const list = document.createElement("ol");
    list.className = "flow";
    steps.forEach(function (s, i) {
      const li = document.createElement("li");
      const box = document.createElement("div");
      const name = document.createElement("strong");
      const detail = document.createElement("span");
      li.style.setProperty("--i", i);
      name.textContent = s[0];
      detail.textContent = s[1];
      box.append(name, detail);
      li.appendChild(box);
      list.appendChild(li);
    });
    return list;
  };

  window.initReveal = initReveal;
  initReveal(document);
})();
