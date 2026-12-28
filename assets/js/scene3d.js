/**
 * El mundo del recorrido (three.js, alojado en assets/vendor/three).
 *
 * Dos capas en el mismo lienzo, detrás del contenido:
 *  - la ciudad de datos: un suelo de servidores con peticiones que circulan entre ellos;
 *  - los objetos: uno por lugar, siempre dentro del hueco .stage que le reserva la página,
 *    así nunca queda encima ni detrás de un texto.
 *
 * journey.js decide a dónde se viaja; aquí solo se mueve la cámara. Es decorativo
 * (aria-hidden): sin WebGL la página funciona igual y los huecos desaparecen.
 */
import * as THREE from "../vendor/three/three.module.min.js";

(function () {
  "use strict";

  const canvas = document.getElementById("scene3d");
  const J = window.journey;
  const root = document.documentElement;
  if (!canvas || !J) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    root.classList.add("no-webgl");
    return;
  }

  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const lerp = (a, b, t) => a + (b - a) * t;

  const GROUND = 0x0b0e14;
  const BLUE = 0x0a6cff;
  const SKY = 0x6ea8ff;
  const WHITE = 0xf1f4f9;
  const STEEL = 0x39465f;

  renderer.setClearColor(GROUND, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.autoClear = false;

  const FOV = 34;
  const TAN = Math.tan((FOV * Math.PI) / 360);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 160);
  const city = new THREE.Scene();
  const stageScene = new THREE.Scene();

  /* ------------------------------------------------------------ luz: un estudio pequeño para que el metal tenga qué reflejar */
  (function light() {
    const studio = new THREE.Scene();
    const panel = (color, power, w, h, x, y, z) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      studio.add(m);
    };
    studio.background = new THREE.Color(0x10151f);
    panel(0xffffff, 9, 6, 3, 0, 7, 2);
    panel(0xcfe0ff, 5, 3, 7, -7, 1, 3);
    panel(0x2f7dff, 7, 3, 7, 7, -1, 1);
    panel(0xffffff, 2.4, 8, 2, 0, -2, 8);
    const pmrem = new THREE.PMREMGenerator(renderer);
    stageScene.environment = pmrem.fromScene(studio, 0.03).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 5, 7);
    stageScene.add(key);
    const rim = new THREE.DirectionalLight(0x3a86ff, 1.6);
    rim.position.set(-6, 1, -3);
    stageScene.add(rim);
  })();

  /* ------------------------------------------------------------ ciudad de datos */
  const FLOOR = -5.2;
  const LOOP = 96; // el suelo se repite cada 96 unidades: basta con mover el grupo
  const wide = window.innerWidth >= 992;
  const cityGroup = new THREE.Group();
  city.add(cityGroup);
  city.fog = new THREE.Fog(GROUND, 8, 46);

  // Azar repetible: el mundo es el mismo en cada visita
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  (function buildRacks() {
    const cols = wide ? 22 : 10;
    const rows = 16;
    const count = cols * rows * 2;
    const racks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), count);
    const leds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    let n = 0;
    for (let r = 0; r < rows; r += 1) {
      for (let k = 0; k < cols; k += 1) {
        const x = (k - (cols - 1) / 2) * 4 + (k >= cols / 2 ? 1.2 : -1.2);
        const h = 0.8 + rand() * rand() * 5.2;
        const lit = rand();
        const tone = 0.75 + rand() * 0.6;
        for (let copy = 0; copy < 2; copy += 1) {
          const z = -(r * (LOOP / rows)) - copy * LOOP;
          m.compose(new THREE.Vector3(x, FLOOR + h / 2, z), q, new THREE.Vector3(2.5, h, 4.4));
          racks.setMatrixAt(n, m);
          racks.setColorAt(n, c.setRGB(0.012 * tone, 0.019 * tone, 0.036 * tone));
          // franja de luces en el frente de cada servidor
          m.compose(new THREE.Vector3(x, FLOOR + h - 0.28, z + 2.21), q, lit > 0.5 ? new THREE.Vector3(1.9, 0.07, 0.03) : new THREE.Vector3(0.001, 0.001, 0.001));
          leds.setMatrixAt(n, m);
          leds.setColorAt(n, c.setHex(lit > 0.62 ? BLUE : SKY));
          n += 1;
        }
      }
    }
    racks.frustumCulled = leds.frustumCulled = false;
    cityGroup.add(racks, leds);
  })();

  // Peticiones que circulan por las calles; durante el viaje se estiran
  const cityLights = [cityGroup.children[1].material];
  const PACKETS = wide ? 90 : 36;
  const packets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 1), new THREE.MeshBasicMaterial(), PACKETS);
  packets.frustumCulled = false;
  const packetData = [];
  (function buildPackets() {
    const c = new THREE.Color();
    for (let i = 0; i < PACKETS; i += 1) {
      const street = Math.round((rand() - 0.5) * (wide ? 18 : 8));
      packetData.push({
        x: street * 4 + (street >= 0 ? 3.2 : -3.2) + (rand() - 0.5) * 0.9,
        y: FLOOR + 0.3 + rand() * (rand() > 0.8 ? 7 : 1.6),
        z: rand() * LOOP,
        speed: (3 + rand() * 7) * (rand() > 0.5 ? 1 : -1)
      });
      packets.setColorAt(i, c.setHex(rand() > 0.72 ? WHITE : rand() > 0.4 ? SKY : BLUE));
    }
    city.add(packets);
    cityLights.push(packets.material);
  })();

  /* ------------------------------------------------------------ texturas dibujadas */
  const FONT = "Archivo, system-ui, sans-serif";

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
    ctx.closePath();
  }

  const screenCanvas = makeCanvas(512, 1024);
  const screenCtx = screenCanvas.getContext("2d");
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 4;

  const screenStates = [
    { online: false, rows: [] },
    { online: false, rows: ["p"] },
    { online: false, rows: ["p", "p"] },
    { online: false, rows: ["p", "p", "p"] },
    { online: true, rows: ["s", "p", "p"] },
    { online: true, rows: ["s", "s", "p"] },
    { online: true, rows: ["s", "s", "s"] }
  ];

  function drawScreen(state) {
    const ctx = screenCtx;
    ctx.clearRect(0, 0, 512, 1024);
    ctx.save();
    roundRect(ctx, 0, 0, 512, 1024, 64);
    ctx.clip();
    ctx.fillStyle = "#eef2f8";
    ctx.fillRect(0, 0, 512, 1024);

    ctx.fillStyle = state.online ? "#0066e0" : "#1b2230";
    ctx.fillRect(0, 0, 512, 250);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 46px " + FONT;
    ctx.fillText("Ventas de hoy", 40, 130);
    ctx.font = "500 30px " + FONT;
    ctx.fillText(state.online ? "Con conexión" : "Sin conexión, guardando aquí", 40, 186);

    for (let i = 0; i < 4; i += 1) {
      const y = 286 + i * 128;
      const row = state.rows[i];
      roundRect(ctx, 32, y, 448, 108, 22);
      ctx.fillStyle = row ? "#ffffff" : "#e2e8f1";
      ctx.fill();
      if (!row) continue;
      ctx.fillStyle = "#12161c";
      ctx.font = "600 32px " + FONT;
      ctx.fillText("Venta " + (i + 1), 60, y + 65);
      const synced = row === "s";
      ctx.fillStyle = synced ? "#0b7a3b" : "#a34a00";
      ctx.font = "600 27px " + FONT;
      const label = synced ? "sincronizada" : "pendiente";
      ctx.fillText(label, 452 - ctx.measureText(label).width, y + 65);
    }

    roundRect(ctx, 32, 868, 448, 104, 52);
    ctx.fillStyle = "#0066e0";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 34px " + FONT;
    const txt = "Registrar venta";
    ctx.fillText(txt, 256 - ctx.measureText(txt).width / 2, 932);
    ctx.restore();
    screenTex.needsUpdate = true;
  }

  /* ------------------------------------------------------------ objetos */
  const std = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.32, metalness: 0.35 }, o || {}));
  const V = (x, y) => new THREE.Vector2(x, y);

  function extrude(shape, depth, material, bevel) {
    const b = bevel === undefined ? 0.03 : bevel;
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 4, curveSegments: 24
    });
    geo.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geo, material);
  }

  function rounded(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  }

  // Alto y ancho que ocupa el objeto al girar: con eso se encaja en su hueco
  function group(height, width) {
    const g = new THREE.Group();
    g.userData.height = height;
    g.userData.width = width;
    g.userData.tick = function () {};
    return g;
  }

  function buildPhone() {
    const g = group(2.25, 1.2);
    g.add(extrude(rounded(1.0, 2.04, 0.16), 0.08, std(0x2a3347, { roughness: 0.22, metalness: 0.85 })));
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.93, 1.9),
      new THREE.MeshBasicMaterial({ map: screenTex, transparent: true, toneMapped: false })
    );
    screen.position.z = 0.074;
    g.add(screen);
    g.userData.turn = -0.38;
    return g;
  }

  // </> código
  function buildBrackets() {
    const g = group(1.3, 2.1);
    const poly = (pts, color, x) => {
      const m = extrude(new THREE.Shape(pts.map((p) => V(p[0], p[1]))), 0.18, std(color));
      m.position.x = x;
      g.add(m);
      return m;
    };
    const left = poly([[0.2, 0.5], [-0.25, 0], [0.2, -0.5], [0.36, -0.36], [0.02, 0], [0.36, 0.36]], BLUE, -0.66);
    const right = poly([[-0.2, 0.5], [-0.36, 0.36], [-0.02, 0], [-0.36, -0.36], [-0.2, -0.5], [0.25, 0]], BLUE, 0.66);
    poly([[0.09, 0.55], [0.25, 0.55], [-0.09, -0.55], [-0.25, -0.55]], WHITE, 0);
    g.userData.tick = (t) => {
      const open = Math.sin(t * 0.9) * 0.05;
      left.position.x = -0.68 - open;
      right.position.x = 0.68 + open;
    };
    return g;
  }

  // historial de git: los commits se encienden en orden
  function buildGit() {
    const g = group(2.35, 1.3);
    const nodes = [[-0.35, -0.95], [-0.35, -0.3], [0.4, 0.05], [-0.35, 0.35], [0.4, 0.62], [-0.35, 1.0]];
    const edges = [[0, 1], [1, 3], [3, 5], [1, 2], [2, 4], [4, 5]];
    const up = new THREE.Vector3(0, 1, 0);
    edges.forEach((e) => {
      const A = new THREE.Vector3(nodes[e[0]][0], nodes[e[0]][1], 0);
      const dir = new THREE.Vector3(nodes[e[1]][0], nodes[e[1]][1], 0).sub(A);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, dir.length(), 16), std(STEEL, { metalness: 0.7 }));
      bar.position.copy(A).addScaledVector(dir, 0.5);
      bar.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      g.add(bar);
    });
    const balls = nodes.map((n, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), std(i % 2 && i !== 5 ? WHITE : BLUE));
      m.position.set(n[0], n[1], 0);
      g.add(m);
      return m;
    });
    g.userData.tick = (t) => balls.forEach((b, i) => {
      const wave = Math.max(0, 1 - Math.abs(((t * 1.6) % 8) - i) * 1.4);
      b.scale.setScalar(1 + wave * 0.28);
    });
    return g;
  }

  // contenedores que se acomodan
  function buildContainers() {
    const g = group(1.35, 1.9);
    const boxes = [[SKY, -0.4], [BLUE, 0], [WHITE, 0.4]].map((c, i) => {
      const box = new THREE.Group();
      box.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.6), std(c[0], { metalness: 0.3 })));
      const rib = std(c[0], { metalness: 0.3, roughness: 0.5 });
      for (let k = -5; k <= 5; k += 1) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.64), rib);
        r.position.x = k * 0.128;
        box.add(r);
      }
      box.position.y = c[1];
      g.add(box);
      box.userData.i = i;
      return box;
    });
    g.userData.tick = (t) => boxes.forEach((b, i) => { b.position.x = Math.sin(t * 0.7 + i * 2.1) * 0.13; });
    g.userData.turn = -0.5;
    return g;
  }

  // base de datos
  function buildDatabase() {
    const g = group(1.5, 1.4);
    const discs = [-0.44, 0, 0.44].map((y, i) => {
      const d = new THREE.Group();
      d.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 64), std(i === 1 ? WHITE : BLUE)));
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: i === 1 ? BLUE : 0xbfd8ff }));
      led.position.set(0.2, 0, 0.6);
      d.add(led);
      d.position.y = y;
      g.add(d);
      return d;
    });
    g.userData.tick = (t) => discs.forEach((d, i) => { d.position.y = (i - 1) * (0.44 + Math.sin(t * 0.9) * 0.05); });
    g.userData.tilt = 0.32;
    return g;
  }

  // procesador
  function buildChip() {
    const g = group(2.0, 2.05);
    g.add(extrude(rounded(1.4, 1.4, 0.08), 0.12, std(STEEL, { metalness: 0.6 })));
    const core = extrude(rounded(0.78, 0.78, 0.05), 0.12, std(BLUE, { emissive: BLUE, emissiveIntensity: 0.2 }));
    core.position.z = 0.1;
    g.add(core);
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 116px " + FONT;
    ctx.textAlign = "center";
    ctx.fillText("CR", 128, 170);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    label.position.z = 0.196;
    g.add(label);
    const pin = std(WHITE, { metalness: 0.8, roughness: 0.25 });
    for (let i = 0; i < 6; i += 1) {
      const o = -0.55 + i * 0.22;
      [[o, 0.83, 0.09, 0.28], [o, -0.83, 0.09, 0.28], [0.83, o, 0.28, 0.09], [-0.83, o, 0.28, 0.09]].forEach((p) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(p[2], p[3], 0.05), pin);
        m.position.set(p[0], p[1], 0);
        g.add(m);
      });
    }
    g.userData.tick = (t) => { core.material.emissiveIntensity = 0.25 + Math.sin(t * 1.8) * 0.2; };
    return g;
  }

  // dos engranajes que encajan
  function buildGears() {
    const g = group(1.9, 2.05);
    const gear = (teeth, rO, rI, hole, color) => {
      const s = new THREE.Shape();
      const da = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i += 1) {
        [[rI, 0], [rO, 0.14], [rO, 0.38], [rI, 0.52]].forEach((p, k) => {
          const a = (i + p[1]) * da;
          const x = Math.cos(a) * p[0];
          const y = Math.sin(a) * p[0];
          if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
        });
      }
      s.closePath();
      const h = new THREE.Path();
      h.absarc(0, 0, hole, 0, Math.PI * 2, true);
      s.holes.push(h);
      return extrude(s, 0.18, std(color, { metalness: 0.55 }), 0.02);
    };
    const a = gear(14, 0.66, 0.53, 0.22, BLUE);
    a.position.set(-0.34, -0.22, 0);
    const b = gear(9, 0.45, 0.32, 0.13, WHITE);
    b.position.set(0.52, 0.42, 0);
    g.add(a, b);
    g.userData.tick = (t) => { a.rotation.z = t * 0.3; b.rotation.z = -t * 0.3 * (14 / 9) + 0.12; };
    return g;
  }

  // nube con peticiones que suben
  function buildCloud() {
    const g = group(1.6, 1.8);
    const mat = std(0xdfe9fb, { roughness: 0.55, metalness: 0.05 });
    [[0, 0.1, 0.44], [-0.5, -0.08, 0.31], [0.5, -0.05, 0.34], [0.2, 0.26, 0.32]].forEach((c) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(c[2], 40, 28), mat);
      m.position.set(c[0], c[1], 0);
      g.add(m);
    });
    const base = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.0, 8, 24), mat);
    base.rotation.z = Math.PI / 2;
    base.position.y = -0.19;
    g.add(base);
    const drops = [-0.4, 0, 0.4].map((x) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.2, 0.09), std(BLUE, { emissive: BLUE, emissiveIntensity: 0.35 }));
      m.position.x = x;
      g.add(m);
      return m;
    });
    g.userData.tick = (t) => drops.forEach((d, i) => {
      const k = (t * 0.45 + i * 0.33) % 1;
      d.position.y = -0.85 + k * 0.5;
      d.scale.setScalar(Math.max(Math.sin(Math.PI * k), 0.01));
    });
    return g;
  }

  // terminal
  function buildTerminal() {
    const g = group(1.25, 1.85);
    const c = makeCanvas(1024, 660);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b0e14";
    ctx.fillRect(0, 0, 1024, 660);
    ctx.fillStyle = "#0066e0";
    ctx.fillRect(0, 0, 1024, 84);
    ctx.font = "600 50px Consolas, 'Courier New', monospace";
    [["$ git switch -c nueva-idea", "#eef2f8"], ["$ npm test", "#eef2f8"], ["pruebas superadas", "#8fd6a8"], ["$ git push", "#eef2f8"], ["publicado", "#8fd6a8"]]
      .forEach((ln, i) => { ctx.fillStyle = ln[1]; ctx.fillText(ln[0], 56, 180 + i * 98); });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    g.add(extrude(rounded(1.7, 1.12, 0.06), 0.08, std(STEEL, { metalness: 0.7 })));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.04), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    screen.position.z = 0.073;
    g.add(screen);
    return g;
  }

  // avión de papel
  function buildPlane() {
    const g = group(1.25, 1.9);
    const v = new Float32Array([
      1.0, 0, 0, -0.7, 0.05, 0.62, -0.5, 0, 0.07,
      1.0, 0, 0, -0.5, 0, -0.07, -0.7, 0.05, -0.62,
      1.0, 0, 0, -0.5, 0, 0.07, -0.55, -0.34, 0,
      1.0, 0, 0, -0.55, -0.34, 0, -0.5, 0, -0.07
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(v, 3));
    geo.computeVertexNormals();
    const plane = new THREE.Mesh(geo, std(WHITE, { roughness: 0.6, metalness: 0, side: THREE.DoubleSide, flatShading: true }));
    plane.rotation.set(0.75, -0.35, 0.28);
    g.add(plane);
    g.userData.tick = (t) => { plane.position.y = Math.sin(t * 1.1) * 0.09; plane.rotation.z = 0.28 + Math.sin(t * 0.8) * 0.07; };
    return g;
  }

  // el mismo teléfono aparece en la portada y en la demostración
  const BUILDERS = {
    hero: buildPhone, about: buildBrackets, resume: buildGit, portfolio: buildContainers, offline: buildPhone, archive: buildDatabase,
    skills: buildChip, practices: buildGears, services: buildCloud, blog: buildTerminal, contact: buildPlane
  };

  /* ------------------------------------------------------------ lugares del mundo */
  const SPACING = 34;
  const stations = J.places.map((el, i) => {
    const build = BUILDERS[el.id];
    const obj = build ? build() : null;
    const x = i === 0 ? 0 : (i % 2 ? 1 : -1) * 5;
    const s = { el: el, stageEl: el.querySelector(".stage"), obj: obj, pos: new THREE.Vector3(x, 0, -i * SPACING), rect: null };
    if (obj) {
      obj.position.copy(s.pos);
      obj.visible = false;
      stageScene.add(obj);
    }
    return s;
  });

  /* ------------------------------------------------------------ medidas */
  let vw = 1;
  let vh = 1;
  let ratio = Math.min(window.devicePixelRatio || 1, wide ? 1.75 : 1.5);

  function pageBox(el) {
    let x = 0;
    let y = 0;
    for (let n = el; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight };
  }

  function measure() {
    vw = root.clientWidth;
    // en el celular la barra del navegador aparece y desaparece: se conserva la altura mayor
    vh = finePointer ? window.innerHeight : Math.max(window.innerHeight, canvas.clientHeight);
    renderer.setPixelRatio(ratio);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    stations.forEach((s) => { s.rect = s.stageEl && s.stageEl.offsetParent ? pageBox(s.stageEl) : null; });
  }

  // Distancia a la que el objeto llena su hueco
  function distanceFor(s) {
    if (!s.obj || !s.rect) return 7;
    const h = Math.min(s.rect.h * 0.9, (s.rect.w * 0.96 * s.obj.userData.height) / s.obj.userData.width);
    return (s.obj.userData.height * vh) / (h * 2 * TAN);
  }

  /* ------------------------------------------------------------ cursor */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (finePointer && !reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      mouse.tx = (e.clientX / vw) * 2 - 1;
      mouse.ty = (e.clientY / vh) * 2 - 1;
    }, { passive: true });
  }

  /* ------------------------------------------------------------ un cuadro */
  const camA = new THREE.Vector3();
  const camB = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const vPos = new THREE.Vector3();
  const vScale = new THREE.Vector3();

  function poseOf(s, target) {
    target.set(s.pos.x, 0, s.pos.z + distanceFor(s));
    return target;
  }

  // Desplazamiento de la imagen para que el objeto caiga justo en el centro de su hueco
  function shiftOf(s, scroll) {
    return s.rect ? { x: vw / 2 - s.rect.cx, y: vh / 2 - (s.rect.cy - scroll) } : { x: 0, y: 0 };
  }

  // Sin recorrido manda el hueco más visible
  function mostVisible(scroll) {
    let best = J.a;
    let score = 0;
    stations.forEach((s, i) => {
      if (!s.rect || !s.obj) return;
      const top = s.rect.cy - s.rect.h / 2 - scroll;
      const seen = Math.min(top + s.rect.h, vh) - Math.max(top, 0);
      if (seen > score) { score = seen; best = i; }
    });
    return best;
  }

  function update(t, dt) {
    const y = window.scrollY;
    let ia = J.a;
    let ib = J.b;
    let f = J.f;
    const on = J.enabled || J.flying; // en celular el mundo despierta solo durante un viaje
    if (!on) { ia = ib = mostVisible(y); f = 0; }

    const a = stations[ia];
    const b = stations[ib];
    const flying = f > 0 && ia !== ib;
    const energy = on ? J.energy : 0;

    mouse.x = lerp(mouse.x, mouse.tx, 0.06);
    mouse.y = lerp(mouse.y, mouse.ty, 0.06);

    /* cámara: vuela por encima del lugar que deja y baja en el siguiente */
    poseOf(a, camA);
    poseOf(b, camB);
    const arc = Math.sin(Math.PI * f);
    const px = lerp(camA.x, camB.x, f);
    const pz = lerp(camA.z, camB.z, f);
    const bank = flying ? clamp((camB.x - camA.x) / 10, -1, 1) * arc * 0.16 : 0;

    /* capa 1: la ciudad */
    camera.position.set(px + mouse.x * 0.35, arc * 1.8 - mouse.y * 0.15, pz);
    camera.rotation.set(lerp(0.1, -0.1, arc), 0, -bank);
    camera.fov = FOV + energy * 26;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    cityGroup.position.z = Math.ceil((pz + 6) / LOOP) * LOOP;
    city.fog.near = lerp(8, 20, energy);
    city.fog.far = lerp(50, 92, energy);

    // en reposo las luces bajan, para no competir con el texto; sin recorrido se apagan
    cityLights.forEach((m) => {
      m.color.setScalar(lerp(0.32, 1, energy));
      m.visible = on;
    });

    const stretch = 1.1 + energy * 13;
    for (let i = 0; i < PACKETS; i += 1) {
      const p = packetData[i];
      p.z += p.speed * dt * (1 + energy * 2.5);
      // siempre dentro del tramo que ve la cámara
      const local = ((((p.z - pz) % LOOP) + LOOP) % LOOP) - LOOP - 5;
      matrix.compose(vPos.set(p.x, p.y, pz + local), quat, vScale.set(1, 1, stretch));
      packets.setMatrixAt(i, matrix);
    }
    packets.instanceMatrix.needsUpdate = true;

    renderer.clear();
    renderer.render(city, camera);

    /* capa 2: los objetos */
    const sa = shiftOf(a, flying ? J.ya : y);
    const sb = flying ? shiftOf(b, J.startOf(ib)) : sa;
    camera.fov = FOV;
    camera.position.set(px, arc * 2.6, pz);
    camera.rotation.set(-arc * 0.16, 0, -bank);
    camera.setViewOffset(vw, vh, lerp(sa.x, sb.x, f), lerp(sa.y, sb.y, f), vw, vh);

    stations.forEach((s) => {
      if (!s.obj) return;
      const here = (s === a || (flying && s === b)) && !!s.rect;
      s.obj.visible = here;
      if (!here) return;
      const u = s.obj.userData;
      u.tick(t);
      s.obj.position.y = Math.sin(t * 0.9) * 0.03 * u.height;
      s.obj.rotation.set(
        (u.tilt || 0.1) + mouse.y * 0.22,
        (u.turn || 0.35) + Math.sin(t * 0.45) * 0.22 + mouse.x * 0.45 + (flying ? (s === a ? f : f - 1) * 2.4 * J.dir : 0),
        0
      );
    });

    renderer.clearDepth();
    renderer.render(stageScene, camera);
  }

  /* ------------------------------------------------------------ pantalla del teléfono: bucle, y espejo de la demostración */
  let stateIndex = 0;
  let nextState = 0;
  let mirrored = false;
  drawScreen(screenStates[reduceMotion ? 4 : 0]);

  window.addEventListener("demo-state", (e) => {
    mirrored = true;
    drawScreen({ online: e.detail.online, rows: e.detail.rows.slice(-4) });
    if (reduceMotion) requestAnimationFrame(() => update(0, 0));
  });

  function stepScreen(time) {
    if (mirrored || time < nextState) return;
    drawScreen(screenStates[stateIndex]);
    nextState = time + (stateIndex === screenStates.length - 1 ? 2600 : 1100);
    stateIndex = (stateIndex + 1) % screenStates.length;
  }

  /* ------------------------------------------------------------ bucle y rendimiento */
  let previous = 0;
  let frames = 0;
  let slow = 0;

  function frame(time) {
    requestAnimationFrame(frame);
    if (document.hidden) { previous = 0; return; }
    const dt = previous ? Math.min(time - previous, 60) : 16;
    if (previous) {
      frames += 1;
      if (time - previous > 30) slow += 1;
      if (frames === 90) {
        // calidad adaptativa: si el equipo va justo, baja la resolución
        if (slow > 30 && ratio > 0.8) { ratio = Math.max(ratio * 0.7, 0.75); measure(); }
        frames = slow = 0;
      }
    }
    previous = time;
    stepScreen(time);
    update(time / 1000, dt / 1000);
  }

  measure();
  root.classList.add("webgl");

  if (reduceMotion) {
    // Escena quieta: un cuadro ahora y otro cuando cambia el scroll
    let queued = false;
    const once = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; update(0, 0); });
    };
    once();
    window.addEventListener("scroll", once, { passive: true });
    new ResizeObserver(() => { measure(); once(); }).observe(document.body);
  } else {
    requestAnimationFrame(frame);
    let timer = 0;
    const later = () => { clearTimeout(timer); timer = setTimeout(measure, 60); };
    new ResizeObserver(later).observe(document.body);
    window.addEventListener("resize", later);
  }

  document.fonts.ready.then(() => { drawScreen(screenStates[reduceMotion ? 4 : 0]); measure(); });
})();
