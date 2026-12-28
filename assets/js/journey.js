/**
 * El recorrido: cada sección es un lugar y la rueda del mouse lleva de uno a otro.
 *
 * Con mouse y pantalla ancha, los lugares se separan con un tramo vacío. Dentro de un lugar
 * el scroll es el normal del navegador; al llegar al borde, el siguiente giro viaja al
 * lugar vecino. El teclado, los enlaces y la barra de desplazamiento usan el mismo viaje.
 *
 * En celular y tablet el dedo desplaza la página como siempre; el mismo viaje ocurre solo
 * al tocar un enlace, el mapa o el botón «siguiente». Con movimiento reducido no hay viajes.
 *
 * Publica window.journey, que la escena 3D (scene3d.js) lee en cada cuadro:
 *   a, b    índices del lugar de origen y el de destino
 *   f       avance entre los dos, de 0 a 1 (ya suavizado)
 *   ya      scroll con el que se congeló el lugar de origen
 *   energy  0 en reposo, 1 en la mitad del viaje
 *   flying  hay un viaje en curso (también en celular)
 *
 * Al cambiar de lugar emite "place-change" con { index }, que usa la barra del celular.
 */
(function () {
  "use strict";

  const root = document.documentElement;
  const places = Array.prototype.slice.call(document.querySelectorAll("main > [data-place]"));
  if (places.length < 2) return;

  const media = window.matchMedia(
    "(min-width: 992px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const touch = window.matchMedia("(max-width: 991.98px) and (prefers-reduced-motion: no-preference)");
  const last = places.length - 1;
  const main = document.getElementById("main");

  const J = window.journey = {
    places: places, enabled: false, a: 0, b: 0, f: 0, ya: 0, energy: 0, dir: 1, flying: false,
    startOf: startOf, travel: travel
  };

  let current = 0;
  let flight = null; // viaje en curso
  let vh = window.innerHeight;
  let bounds = [];

  /* ------------------------------------------------------------ medidas */
  function measure() {
    vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    bounds = places.map(function (el, i) {
      const start = el.offsetTop;
      const end = i === last ? max : Math.max(start, start + el.offsetHeight - vh);
      return { start: start, end: Math.max(start, end) };
    });
  }

  function startOf(i) { return bounds[i].start; }

  // En qué lugar está un scroll dado, o entre cuáles dos
  function locate(y) {
    for (let i = 0; i <= last; i += 1) {
      if (y <= bounds[i].end + 1) return { i: i, f: 0 };
      if (i < last && y < bounds[i + 1].start - 1) {
        return { i: i, f: (y - bounds[i].end) / (bounds[i + 1].start - bounds[i].end) };
      }
    }
    return { i: last, f: 0 };
  }

  const smooth = function (t) { return t * t * (3 - 2 * t); };

  function readScroll() {
    if (flight || !J.enabled) return;
    const y = window.scrollY;
    const at = locate(y);
    J.a = at.i;
    J.b = at.f ? at.i + 1 : at.i;
    J.f = smooth(at.f);
    J.ya = at.f ? bounds[at.i].end : y;
    J.energy = Math.sin(Math.PI * at.f);
    if (!at.f) setCurrent(at.i);
  }

  /* ------------------------------------------------------------ mapa de lugares */
  const map = document.createElement("nav");
  map.className = "place-map";
  map.setAttribute("aria-label", "Lugares del recorrido");
  map.innerHTML = "<ul>" + places.map(function (el) {
    return '<li><a href="#' + el.id + '"><span>' + el.dataset.place + "</span></a></li>";
  }).join("") + "</ul>";
  document.body.appendChild(map);
  const mapLinks = Array.prototype.slice.call(map.querySelectorAll("a"));
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.navmenu a[href^="#"]'));

  function mark(links, id) {
    links.forEach(function (a) {
      if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function announce(i) {
    window.dispatchEvent(new CustomEvent("place-change", { detail: { index: i } }));
  }

  function setCurrent(i) {
    if (current === i && mapLinks[i].hasAttribute("aria-current")) return;
    current = i;
    mark(mapLinks, places[i].id);
    mark(navLinks, places[i].id);
    if (!J.enabled) J.a = J.b = i;
    announce(i);
  }

  // Sin recorrido, el lugar actual lo decide lo que cruza el centro de la pantalla
  const spy = new IntersectionObserver(function (entries) {
    if (J.enabled || flight) return;
    entries.forEach(function (e) { if (e.isIntersecting) setCurrent(places.indexOf(e.target)); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  places.forEach(function (el) { spy.observe(el); });

  /* ------------------------------------------------------------ nombre del destino durante el viaje */
  const sign = document.createElement("p");
  sign.className = "flight-name";
  sign.setAttribute("aria-hidden", "true");
  document.body.appendChild(sign);

  /* ------------------------------------------------------------ viaje */
  function jumpTo(y) { window.scrollTo({ top: y, behavior: "instant" }); }

  // El punto de fuga es el centro de la pantalla, también en lugares más altos que ella
  function aim(el) {
    el.style.transformOrigin = "50% " + (window.scrollY + vh / 2 - el.offsetTop) + "px";
  }

  function travel(to, options) {
    const o = options || {};
    if (!(J.enabled || touch.matches) || to < 0 || to > last) return;
    if (flight) return;

    if (to === current && J.f === 0) {
      window.scrollTo({ top: bounds[to].start, behavior: "smooth" });
      if (o.focus) focusPlace(to);
      return;
    }

    const from = J.f > 0.5 ? J.b : J.a;
    const f0 = J.f > 0 && to === J.b ? J.f : 0;
    const dir = to > from || (to === from && J.f > 0.5) ? 1 : -1;
    const hops = Math.abs(to - from);
    // En celular los lugares van pegados: se mueve la página entera, y nunca más ancha
    // que la pantalla, porque el navegador alejaría la vista
    const leaving = J.enabled ? places[from] : main;
    const entering = places[to];

    flight = {
      from: from, to: to, dir: dir, f0: f0, jumped: false, entered: false, focus: o.focus,
      leaving: leaving, el: J.enabled ? entering : main,
      start: performance.now(), duration: (J.enabled ? 1050 : 900) + Math.min(Math.max(hops - 1, 0), 4) * 130
    };
    J.flying = true;
    J.dir = dir;
    J.a = from;
    J.b = to;
    J.f = f0;
    J.ya = window.scrollY;
    root.classList.add("is-travelling");
    mark(mapLinks, entering.id);
    mark(navLinks, entering.id);
    announce(to);

    aim(leaving);
    flight.out = leaving.animate(
      [{ opacity: 1, transform: "none" }, { opacity: 0, transform: J.enabled && dir > 0 ? "scale(1.14)" : "scale(0.94)" }],
      { duration: 300, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }
    );
    sign.textContent = entering.dataset.place;
    sign.animate(
      [
        { opacity: 0, transform: "scale(0.7)" },
        { opacity: 1, transform: "scale(0.94)", offset: 0.4 },
        { opacity: 1, transform: "scale(1.02)", offset: 0.62 },
        { opacity: 0, transform: "scale(1.5)" }
      ],
      { duration: 640, delay: 180, easing: "linear", fill: "both" }
    );
    requestAnimationFrame(step);
  }

  function step(now) {
    if (!flight) return;
    const k = Math.min((now - flight.start) / flight.duration, 1);
    const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    J.f = flight.f0 + (1 - flight.f0) * eased;
    J.energy = Math.sin(Math.PI * k);

    // El salto de scroll ocurre cuando ya no se ve el contenido del lugar que dejamos
    if (!flight.jumped && now - flight.start >= 310) {
      flight.jumped = true;
      const el = flight.el;
      el.style.opacity = "0";
      jumpTo(bounds[flight.to].start);
      flight.out.cancel();
      flight.leaving.style.transformOrigin = "";
    }

    if (flight.jumped && !flight.entered && k >= 0.58) {
      flight.entered = true;
      const el = flight.el;
      aim(el);
      el.style.opacity = "";
      el.animate(
        [{ opacity: 0, transform: !J.enabled ? "scale(0.96)" : flight.dir > 0 ? "scale(0.9)" : "scale(1.1)" }, { opacity: 1, transform: "none" }],
        { duration: 520, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" }
      ).onfinish = function () { el.style.transformOrigin = ""; };
    }

    if (k < 1) {
      requestAnimationFrame(step);
      return;
    }

    const done = flight;
    flight = null;
    J.flying = false;
    J.a = J.b = done.to;
    J.f = 0;
    J.energy = 0;
    J.ya = window.scrollY;
    landedAt = now;
    locked = true;
    lastDelta = Infinity;
    root.classList.remove("is-travelling");
    setCurrent(done.to);
    readScroll(); // por si el navegador movió la página durante el viaje
    if (done.focus) focusPlace(done.to);
    else if (done.element) done.element.scrollIntoView({ block: "nearest" });
  }

  function focusPlace(i) {
    const el = places[i];
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------ rueda */
  let landedAt = 0;
  let locked = false; // ignora la inercia del gesto que ya nos trajo hasta aquí
  let lastDelta = 0;
  let lastWheel = 0;
  let pushed = 0; // cuánto se ha empujado contra el borde
  let fresh = true; // el gesto empezó con el lugar ya en su borde
  let aimY = 0; // hacia dónde va el scroll suave del navegador

  function edge(dir) { return dir > 0 ? bounds[current].end : bounds[current].start; }

  function onWheel(e) {
    if (!J.enabled || e.ctrlKey || document.body.classList.contains("dialog-open")) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // gesto horizontal: carruseles
    if (flight) { e.preventDefault(); lastWheel = performance.now(); return; }

    const now = performance.now();
    const delta = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaMode === 2 ? e.deltaY * vh : e.deltaY;
    if (!delta) return;
    const dir = delta > 0 ? 1 : -1;
    const y = window.scrollY;

    if (now - lastWheel > 180) {
      pushed = 0;
      locked = false;
      aimY = y;
      fresh = Math.abs(edge(dir) - y) <= 2;
    }
    lastWheel = now;

    if (locked) {
      e.preventDefault();
      // La inercia de un trackpad solo decae; un mouse repite giros grandes e iguales
      const size = Math.abs(delta);
      const stronger = size > lastDelta * 1.5 + 10 && now - landedAt > 250;
      const wheelTurns = size >= 80 && now - landedAt > 900;
      lastDelta = size;
      if (!stronger && !wheelTurns) return;
      locked = false;
      pushed = 0;
      fresh = true;
      aimY = y;
    }

    const limit = edge(dir);

    if ((limit - y) * dir <= 2) {
      e.preventDefault();
      if (pushed * dir < 0) pushed = 0;
      pushed += delta;
      if (Math.abs(pushed) >= (fresh ? 30 : 420)) {
        pushed = 0;
        travel(current + dir);
      }
      return;
    }

    // Todavía queda contenido: scroll normal, sin pasarse del borde
    aimY += delta;
    if ((aimY - limit) * dir > 0) {
      e.preventDefault();
      aimY = limit;
      window.scrollTo({ top: limit, behavior: "smooth" });
    }
  }
  window.addEventListener("wheel", onWheel, { passive: false });

  /* ------------------------------------------------------------ teclado */
  const STEP_KEYS = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 };

  document.addEventListener("keydown", function (e) {
    if (!J.enabled || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.body.classList.contains("dialog-open")) return;
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;

    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      travel(e.key === "Home" ? 0 : last);
      return;
    }

    let dir = STEP_KEYS[e.key];
    if (!dir) return;
    if (e.key === " ") {
      if (e.target.closest("button, a, [role=tab], video")) return;
      if (e.shiftKey) dir = -1;
    }
    if (flight) { e.preventDefault(); return; }

    const y = window.scrollY;
    const limit = edge(dir);
    const amount = e.key.indexOf("Arrow") === 0 ? 90 : vh * 0.85;

    if ((limit - y) * dir <= 2) {
      e.preventDefault();
      if (!e.repeat) travel(current + dir);
    } else if ((y + dir * amount - limit) * dir > 0) {
      e.preventDefault();
      window.scrollTo({ top: limit, behavior: "smooth" });
    }
  });

  // Tabulador: si el foco pasa a otro lugar, el recorrido lo acompaña
  document.addEventListener("focusin", function (e) {
    if (!J.enabled || flight) return;
    const host = e.target.closest("[data-place]") || (e.target.closest(".footer") ? places[last] : null);
    const i = places.indexOf(host);
    if (i < 0 || i === current || e.target === host) return;
    const from = current;
    const at = locate(window.scrollY);
    if (at.f === 0 && at.i === i) return; // el navegador ya llegó
    current = from;
    travel(i);
    if (flight) flight.element = e.target;
  });

  /* ------------------------------------------------------------ enlaces internos e historial */
  function indexOfHash(hash) {
    const id = decodeURIComponent((hash || "").slice(1));
    return places.findIndex(function (el) { return el.id === id; });
  }

  document.addEventListener("click", function (e) {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !(J.enabled || touch.matches) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const i = indexOfHash(a.getAttribute("href"));
    if (i < 0) return;
    e.preventDefault();
    if (flight) return;
    if (location.hash !== a.getAttribute("href")) history.pushState(null, "", a.getAttribute("href"));
    travel(i, { focus: true });
  });

  window.addEventListener("popstate", function () {
    const i = location.hash ? indexOfHash(location.hash) : 0;
    if (i >= 0 && J.enabled && i !== current) travel(i);
  });

  /* ------------------------------------------------------------ barra de desplazamiento: al soltar en un tramo vacío, llega al lugar más cercano */
  let settle = 0;
  window.addEventListener("scroll", function () {
    readScroll();
    clearTimeout(settle);
    if (J.enabled && !flight) settle = setTimeout(arrive, 260);
  }, { passive: true });

  let holding = false;
  window.addEventListener("pointerdown", function () { holding = true; });
  window.addEventListener("pointerup", function () { holding = false; });
  window.addEventListener("scrollend", arrive);

  function arrive() {
    if (!J.enabled || flight || holding || J.f === 0) return;
    travel(J.f > 0.5 ? J.b : J.a);
  }

  /* ------------------------------------------------------------ encendido, apagado y cambios de tamaño */
  function apply() {
    const keep = J.enabled || window.scrollY > 0 ? current : 0;
    J.enabled = media.matches;
    root.classList.toggle("journey", J.enabled);
    measure();
    if (!J.enabled) { J.a = J.b = current; J.f = 0; J.energy = 0; return; }
    const hashed = indexOfHash(location.hash);
    const target = booted ? keep : hashed;
    if (target >= 0 && (booted || hashed > 0)) jumpTo(bounds[target].start);
    readScroll();
  }

  let booted = false;
  apply();
  booted = true;
  setCurrent(current);

  media.addEventListener("change", apply);

  let resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      const inner = window.scrollY - bounds[current].start;
      measure();
      if (J.enabled && !flight) {
        jumpTo(Math.min(bounds[current].start + Math.max(inner, 0), bounds[current].end));
        readScroll();
      }
    }, 120);
  });

  // Los acordeones, las pestañas y las fuentes cambian la altura de los lugares
  if ("ResizeObserver" in window) {
    new ResizeObserver(function () {
      if (flight) return;
      const inside = J.enabled && J.f === 0;
      const offset = window.scrollY - bounds[current].start;
      measure();
      if (!J.enabled) return;
      if (inside) {
        const y = Math.min(bounds[current].start + Math.max(offset, 0), bounds[current].end);
        if (Math.abs(y - window.scrollY) > 1) jumpTo(y);
      }
      readScroll();
    }).observe(document.getElementById("main"));
  }

  // Sin recorrido, los enlaces internos se desplazan con suavidad salvo que se pida menos movimiento
  root.style.scrollBehavior = "";
  if (reduceMotion.matches) root.style.scrollBehavior = "auto";
})();
