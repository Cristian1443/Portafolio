/**
 * Página de detalle: portfolio-details.html?id=N
 * Construye el caso con los datos de portfolio-data.js (textContent, nunca innerHTML con datos).
 */
(function () {
  "use strict";

  const $ = function (id) { return document.getElementById(id); };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showError() {
    $("project-error").hidden = false;
  }

  const id = parseInt(new URLSearchParams(window.location.search).get("id"), 10);
  const project = getProjectData(id);

  if (!project) {
    document.title = "Proyecto no encontrado · Cristian Reyes";
    showError();
    return;
  }

  /* Cabecera */
  document.title = project.title + " · Cristian Reyes";
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", project.summary);

  $("project-title").textContent = project.title;
  $("project-lead").textContent = project.summary;

  /* Video (solo si el proyecto tiene) — sin autoplay: pesa varios MB */
  if (project.video) {
    const video = el("video");
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = videoPoster(project.video);
    video.src = project.video;
    video.setAttribute("aria-label", "Demostración de " + project.title);
    $("project-video").appendChild(video);
    $("project-video").hidden = false;
  }

  /* Recorrido de una petición dentro del sistema */
  if (project.flow) {
    $("project-flow").appendChild(window.renderFlow(project.flow));
    $("project-flow").hidden = false;
  }

  /* Texto */
  $("p-desc").textContent = project.description;
  $("p-challenge").textContent = project.challenge;
  $("p-solution").textContent = project.solution;

  const features = $("p-features");
  project.features.forEach(function (f) { features.appendChild(el("li", "", f)); });

  /* Ficha */
  const facts = $("p-facts");

  function fact(label, value) {
    const row = el("div");
    row.appendChild(el("dt", "", label));
    const dd = el("dd");
    if (typeof value === "string") dd.textContent = value;
    else dd.appendChild(value);
    row.appendChild(dd);
    facts.appendChild(row);
  }

  function link(href, text) {
    const a = el("a", "", text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  if (project.client) fact("Cliente u organización", project.client);
  fact("Categoría", project.category);
  if (project.role) fact("Mi rol", project.role);
  if (project.period) fact("Periodo", project.period);
  if (project.access) fact("Acceso", project.access);
  fact("Tecnologías", project.technologies.join(", "));
  if (project.projectUrl) fact("Proyecto", link(project.projectUrl, "Ver proyecto"));
  if (project.repository) fact("Repositorio", link(project.repository, "Ver código"));

  if (project.related && project.related.length) {
    const wrap = el("span");
    project.related.forEach(function (rid, i) {
      const rel = getProjectData(rid);
      if (!rel) return;
      if (i) wrap.appendChild(document.createTextNode(" · "));
      const a = el("a", "", rel.title);
      a.href = "portfolio-details.html?id=" + rid;
      wrap.appendChild(a);
    });
    fact("Relacionado", wrap);
  }

  /* Siguiente proyecto, en el mismo orden de la portada y en círculo */
  const nextId = portfolioOrder[(portfolioOrder.indexOf(id) + 1) % portfolioOrder.length];
  const next = getProjectData(nextId);
  const nextLink = $("next-project");
  nextLink.href = "portfolio-details.html?id=" + nextId;
  $("next-title").textContent = next.title;

  $("project").hidden = false;
})();
