/**
 * Comportamiento compartido por todas las páginas: encabezado, menú móvil,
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

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector(".mobile-nav-toggle");
  const navmenu = document.getElementById("navmenu");

  function setNav(open) {
    body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    toggle.firstElementChild.className = open ? "bi bi-x-lg" : "bi bi-list";
  }

  if (toggle && navmenu) {
    toggle.addEventListener("click", function () {
      setNav(!body.classList.contains("nav-open"));
    });

    // Un toque en un enlace o en el velo cierra el menú
    navmenu.addEventListener("click", function (e) {
      if (e.target === navmenu || e.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("nav-open")) {
        setNav(false);
        toggle.focus();
      }
    });

    window.matchMedia("(min-width: 992px)").addEventListener("change", function (e) {
      if (e.matches) setNav(false);
    });
  }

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
