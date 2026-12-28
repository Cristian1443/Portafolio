/**
 * Lógica de index.html: proyectos (pestañas, archivo, filtros y video), referencias,
 * blog, demostración sin conexión y formulario de contacto.
 * Depende de site.js, portfolio-data.js y blog-data.js.
 */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Proyectos actuales: pestañas con el recorrido de cada sistema ---------- */
  const current = portfolioOrder.filter(function (id) { return portfolioData[id].group === "actual"; });
  const archive = portfolioOrder.filter(function (id) { return portfolioData[id].group === "archivo"; });
  const total = document.getElementById("project-total");
  if (total) total.textContent = portfolioOrder.length;

  const tabList = document.getElementById("case-tabs");
  const panelBox = document.getElementById("case-panels");

  if (tabList && panelBox) {
    const vertical = window.matchMedia("(min-width: 992px)");

    current.forEach(function (id, i) {
      const p = portfolioData[id];
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "case-tab";
      tab.id = "tab-" + id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "panel-" + id);
      tab.innerHTML = "<strong>" + esc(p.title) + "</strong><span>" + esc(p.client.replace(/ \(.*/, "")) + "</span>";
      tabList.appendChild(tab);

      const panel = document.createElement("div");
      panel.className = "case-panel";
      panel.id = "panel-" + id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.innerHTML = "<h3>" + esc(p.title) + '</h3><p class="case-summary">' + esc(p.summary) + "</p>" +
        '<ul class="case-facts">' + p.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>" +
        '<div class="case-foot"><a class="btn btn-main" href="portfolio-details.html?id=' + id + '">Ver el caso completo</a>' +
        '<p class="case-stack">' + esc(p.technologies.join(", ")) + "</p></div>";
      panel.querySelector(".case-summary").after(window.renderFlow(p.flow));
      panelBox.appendChild(panel);
    });

    const tabs = Array.prototype.slice.call(tabList.children);
    const panels = Array.prototype.slice.call(panelBox.children);

    /* Hasta 991 px los paneles son una fila que se desliza con el dedo y las pestañas la siguen */
    const swipe = window.matchMedia("(max-width: 991.98px)");
    let shown = 0;
    let aimed = -1; // panel al que va un desplazamiento pedido desde una pestaña

    function mark(i) {
      shown = i;
      tabs.forEach(function (t, k) {
        t.setAttribute("aria-selected", String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        panels[k].hidden = k !== i && !swipe.matches;
      });
      if (swipe.matches) {
        const t = tabs[i];
        tabList.scrollTo({ left: t.offsetLeft - (tabList.clientWidth - t.offsetWidth) / 2, behavior: reduceMotion.matches ? "instant" : "smooth" });
      }
    }

    function select(i, focus) {
      mark(i);
      if (swipe.matches && focus !== undefined) {
        aimed = i;
        panelBox.scrollTo({ left: panels[i].offsetLeft - panels[0].offsetLeft, behavior: reduceMotion.matches ? "instant" : "smooth" });
        if (focus) tabs[i].focus({ preventScroll: true });
        return;
      }
      if (focus) {
        tabs[i].focus({ preventScroll: true });
        tabs[i].scrollIntoView({ block: "nearest", inline: "nearest" });
      }
      if (focus !== undefined && !reduceMotion.matches) {
        Array.prototype.forEach.call(panels[i].children, function (el, k) {
          el.animate(
            [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
            { duration: 320, delay: k * 45, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" }
          );
        });
      }
    }

    function orient() { tabList.setAttribute("aria-orientation", vertical.matches ? "vertical" : "horizontal"); }
    vertical.addEventListener("change", orient);
    swipe.addEventListener("change", function () { panelBox.scrollLeft = 0; mark(0); });
    panelBox.addEventListener("pointerdown", function () { aimed = -1; });
    panelBox.addEventListener("scroll", function () {
      if (!swipe.matches) return;
      const max = panelBox.scrollWidth - panelBox.clientWidth;
      const step = panels[1].offsetLeft - panels[0].offsetLeft;
      const i = panelBox.scrollLeft > max - 8 ? panels.length - 1 : Math.min(Math.round(panelBox.scrollLeft / step), panels.length - 1);
      if (aimed >= 0) { if (i === aimed) aimed = -1; return; }
      if (i !== shown) mark(i);
    }, { passive: true });
    orient();

    tabList.addEventListener("click", function (e) {
      const i = tabs.indexOf(e.target.closest(".case-tab"));
      if (i >= 0) select(i, false);
    });
    tabList.addEventListener("keydown", function (e) {
      const i = tabs.indexOf(document.activeElement);
      const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      let next = -1;
      if (move) next = (i + move + tabs.length) % tabs.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(next, true);
    });
    select(0);
  }

  /* ---------- Archivo: carrusel con filtros ---------- */
  function projectCard(id) {
    const p = portfolioData[id];
    const media = p.video
      ? '<video src="' + esc(p.video) + '" poster="' + esc(videoPoster(p.video)) + '" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>'
      : "";
    return '<article class="project-card" data-id="' + id + '" data-kind="' + esc(p.kind) + '">' +
      '<div class="project-media">' + media + "</div>" +
      '<div class="project-body"><h3><a href="portfolio-details.html?id=' + id + '">' + esc(p.title) + "</a></h3>" +
      "<p>" + esc(p.summary) + "</p>" +
      '<p class="project-tech">' + esc(p.technologies.slice(0, 4).join(", ")) + "</p></div></article>";
  }

  const projectGrid = document.getElementById("project-grid");
  const filterBar = document.getElementById("project-filters");
  const filterStatus = document.getElementById("filter-status");

  if (projectGrid && filterBar) {
    projectGrid.innerHTML = archive.map(projectCard).join("");
    projectGrid.setAttribute("data-reveal-group", "");
    projectGrid.querySelectorAll(".project-card").forEach(function (card) {
      const p = portfolioData[card.dataset.id];
      if (!p.video && p.flow) card.querySelector(".project-media").appendChild(window.renderFlow(p.flow));
    });

    filterBar.innerHTML = portfolioFilters.map(function (f, i) {
      return '<button type="button" class="filter-chip" data-filter="' + f.key + '" aria-pressed="' + (i === 0) + '">' + esc(f.label) + "</button>";
    }).join("");

    filterBar.addEventListener("click", function (e) {
      const btn = e.target.closest(".filter-chip");
      if (!btn) return;
      filterBar.querySelectorAll(".filter-chip").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      applyFilter(btn.dataset.filter);
      projectGrid.scrollTo({ left: 0, behavior: "instant" });
      syncRail();
    });

    const prev = document.getElementById("rail-prev");
    const next = document.getElementById("rail-next");

    function syncRail() {
      const max = projectGrid.scrollWidth - projectGrid.clientWidth;
      prev.disabled = projectGrid.scrollLeft < 8;
      next.disabled = projectGrid.scrollLeft > max - 8;
    }
    function slide(dir) {
      projectGrid.scrollBy({ left: dir * projectGrid.clientWidth * 0.7, behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { slide(-1); });
    next.addEventListener("click", function () { slide(1); });
    projectGrid.addEventListener("scroll", syncRail, { passive: true });
    window.addEventListener("resize", syncRail);
    syncRail();

    // Las tarjetas que vuelven a aparecer entran con un fundido corto (200 ms, ease-out)
    function applyFilter(key) {
      let shown = 0;
      Array.prototype.forEach.call(projectGrid.children, function (card) {
        const match = key === "*" || card.dataset.kind === key;
        const wasHidden = card.hidden;
        card.hidden = !match;
        if (match) {
          shown += 1;
          if (wasHidden && !reduceMotion.matches && card.animate) {
            card.animate(
              [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
              { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
            );
          }
        }
      });
      filterStatus.textContent = "Mostrando " + shown + (shown === 1 ? " proyecto" : " proyectos");
    }

    /* Video: la tarjeta muestra una imagen; el archivo se descarga solo cuando
       alguien pone el puntero encima (o llega con el teclado). En táctil y con
       movimiento reducido queda la imagen. */
    if (finePointer.matches && !reduceMotion.matches) {
      projectGrid.querySelectorAll(".project-card").forEach(function (card) {
        const video = card.querySelector("video");
        if (!video) return;
        const play = function () { video.play().catch(function () {}); };
        const stop = function () { video.pause(); };
        card.addEventListener("pointerenter", play);
        card.addEventListener("pointerleave", stop);
        card.addEventListener("focusin", play);
        card.addEventListener("focusout", stop);
      });
    }
  }

  if (window.initReveal) {
    window.initReveal(document.getElementById("archive"));
  }

  /* ---------- Referencias: carrusel con scroll-snap (sin autoplay) ---------- */
  const track = document.querySelector(".t-track");

  if (track) {
    const slides = Array.prototype.slice.call(track.children);
    const counter = document.querySelector(".t-count");
    const gap = 24;
    let active = 0;

    function go(i) {
      const n = (i + slides.length) % slides.length;
      track.scrollTo({ left: n * (track.clientWidth + gap), behavior: reduceMotion.matches ? "auto" : "smooth" });
    }

    function sync() {
      active = Math.round(track.scrollLeft / (track.clientWidth + gap));
      counter.textContent = (active + 1) + " de " + slides.length;
    }

    let syncing = false;
    track.addEventListener("scroll", function () {
      if (syncing) return;
      syncing = true;
      requestAnimationFrame(function () { sync(); syncing = false; });
    }, { passive: true });

    document.querySelector(".t-prev").addEventListener("click", function () { go(active - 1); });
    document.querySelector(".t-next").addEventListener("click", function () { go(active + 1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
    });
    sync();
  }

  /* ---------- Blog: lectura en <dialog> ---------- */
  const dialog = document.getElementById("blog-dialog");

  if (dialog && typeof dialog.showModal === "function") {
    const titleEl = document.getElementById("blog-dialog-title");
    const metaEl = document.getElementById("blog-dialog-meta");
    const bodyEl = document.getElementById("blog-dialog-body");
    let lastTrigger = null;

    document.querySelectorAll("[data-post]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const post = blogPosts[btn.dataset.post];
        if (!post) return;
        titleEl.textContent = post.title;
        metaEl.textContent = post.meta;
        bodyEl.innerHTML = post.content;
        bodyEl.scrollTop = 0;
        lastTrigger = btn;
        document.body.classList.add("dialog-open");
        dialog.showModal();
      });
    });

    // Se libera el scroll y se devuelve el foco en el mismo instante en que se pide cerrar,
    // sin esperar al evento "close" (que llega cuando termina la transición de salida).
    function release() {
      document.body.classList.remove("dialog-open");
      if (lastTrigger) {
        lastTrigger.focus({ preventScroll: true });
        lastTrigger = null;
      }
    }

    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) { release(); dialog.close(); }
    });
    dialog.querySelector(".blog-dialog-close").addEventListener("click", function () { release(); dialog.close(); });
    dialog.addEventListener("cancel", release); // Esc
    dialog.addEventListener("close", release);
  }

  /* ---------- Cómo trabajo: el modo sin conexión, en vivo ---------- */
  const netSwitch = document.getElementById("net-switch");
  const saleBtn = document.getElementById("sale-btn");
  const salesList = document.getElementById("sales");

  if (netSwitch && saleBtn && salesList) {
    const netLabel = document.getElementById("net-label");
    const salesEmpty = document.getElementById("sales-empty");
    const salesStatus = document.getElementById("sales-status");
    let online = false;
    let count = 0;
    let syncTimers = [];

    // El teléfono 3D refleja este mismo estado en la pantalla del teléfono
    function emitState() {
      const rows = Array.prototype.map.call(salesList.children, function (li) {
        return li.dataset.state === "synced" ? "s" : "p";
      });
      window.dispatchEvent(new CustomEvent("demo-state", { detail: { online: online, rows: rows } }));
    }

    function updateStatus() {
      emitState();
      const pending = salesList.querySelectorAll('li[data-state="pending"]').length;
      const synced = salesList.querySelectorAll('li[data-state="synced"]').length;
      salesStatus.textContent = pending + (pending === 1 ? " pendiente" : " pendientes") +
        (synced ? " · " + synced + (synced === 1 ? " sincronizada" : " sincronizadas") : "");
    }

    function setState(li, state) {
      li.dataset.state = state;
      li.querySelector(".val").textContent = state === "pending" ? "pendiente" : "sincronizada";
    }

    function addSale() {
      count += 1;
      const time = new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
      const li = document.createElement("li");
      li.className = "is-new";
      li.innerHTML = '<span class="what">Venta ' + count + " · " + time + '</span><span class="val"></span>';
      salesList.appendChild(li);
      setState(li, "pending");
      salesEmpty.hidden = true;

      // Se conservan las últimas seis para que el comprobante no crezca sin fin
      while (salesList.children.length > 6) salesList.removeChild(salesList.firstElementChild);

      if (online) {
        syncTimers.push(setTimeout(function () { setState(li, "synced"); updateStatus(); }, 600));
      }
      updateStatus();
    }

    function setOnline(next) {
      online = next;
      netSwitch.setAttribute("aria-checked", String(online));
      netLabel.textContent = online ? "Internet encendido" : "Internet apagado";
      emitState();

      if (online) {
        // Los pendientes se sincronizan uno tras otro, como papel que sale de la impresora
        const pending = Array.prototype.slice.call(salesList.querySelectorAll('li[data-state="pending"]'));
        pending.forEach(function (li, i) {
          syncTimers.push(setTimeout(function () { setState(li, "synced"); updateStatus(); }, 450 + i * 420));
        });
      } else {
        syncTimers.forEach(clearTimeout);
        syncTimers = [];
      }
    }

    netSwitch.addEventListener("click", function () { setOnline(!online); });
    saleBtn.addEventListener("click", addSale);
  }

  /* ---------- Experiencia: acordeón, un empleo abierto a la vez ---------- */
  const jobs = Array.prototype.slice.call(document.querySelectorAll(".job"));

  function setJob(job, open) {
    job.dataset.open = String(open);
    job.querySelector(".job-toggle").setAttribute("aria-expanded", String(open));
  }

  jobs.forEach(function (job) {
    job.querySelector(".job-toggle").addEventListener("click", function () {
      const open = job.dataset.open !== "true";
      jobs.forEach(function (other) { if (other !== job) setJob(other, false); });
      setJob(job, open);
    });
  });

  /* ---------- Contacto: el formulario abre el correo con el mensaje listo ----------
     El sitio es estático (no hay servidor que reciba formularios): se abre WhatsApp o el
     correo con el texto escrito, en lugar de un envío que fallaría en silencio. */
  const form = document.getElementById("contact-form");

  if (form) {
    const status = document.getElementById("form-status");
    const TO = "cr59828@gmail.com";
    const PHONE = "573006136656";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const data = new FormData(form);
      const name = data.get("name").toString().trim();
      const message = data.get("message").toString().trim();
      if (e.submitter && e.submitter.value === "mail") {
        window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent("Mensaje de " + name + " desde el portafolio") +
          "&body=" + encodeURIComponent(message + "\n\n" + name);
        status.textContent = "Se abrió tu correo con el mensaje listo. Si no pasó nada, escríbeme a " + TO + ".";
      } else {
        window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent("Hola Cristian, soy " + name + ". " + message), "_blank", "noopener");
        status.textContent = "Se abrió WhatsApp con el mensaje listo. Si no pasó nada, escríbeme al +57 300 613 6656.";
      }
    });
  }
})();
