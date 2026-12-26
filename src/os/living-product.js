
// @ts-nocheck
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

const A = window.AIME, S = A.state, PI = Math.PI;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch {
  A.toast('WebGL indisponible : affichage 2D activé.');
}

if (renderer) {
  const host = document.getElementById('gl');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 900 ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090a0f');

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 0.1, 300);

  // Cinematic 3-point lighting matching the reference brushed titanium look
  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.0);
  keyLight.position.set(-5, 6, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xb2d4ff, 1.05);
  rimLight.position.set(6, -1.5, 4);
  scene.add(rimLight);

  const rosetteGlow = new THREE.PointLight(0x7fbdf8, 1.4, 8);
  rosetteGlow.position.set(0, 0, 2.2);
  scene.add(rosetteGlow);

  // Brushed metal procedural bump texture
  function brushedTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#808080';
    x.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y++) {
      const v = 112 + Math.floor(Math.random() * 34);
      x.fillStyle = `rgb(${v},${v},${v})`;
      x.fillRect(0, y, 512, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }
  const brushBump = brushedTexture();

  // Materials
  const metal = new THREE.MeshStandardMaterial({
    color: 0x9b9388, metalness: 0.92, roughness: 0.28, bumpMap: brushBump, bumpScale: 0.008, envMapIntensity: 1.05
  });
  const metal2 = new THREE.MeshStandardMaterial({
    color: 0x555049, metalness: 0.9, roughness: 0.34, bumpMap: brushBump, bumpScale: 0.006, envMapIntensity: 0.85
  });
  const ceramic = new THREE.MeshStandardMaterial({
    color: 0x1b1c20, metalness: 0.14, roughness: 0.56, envMapIntensity: 0.35
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x090a0f, metalness: 0.18, roughness: 0.65, envMapIntensity: 0.2
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2c286, metalness: 1.0, roughness: 0.24 });
  const magnetMat = new THREE.MeshStandardMaterial({ color: 0xc9ced8, metalness: 1.0, roughness: 0.18 });
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x1a5648, metalness: 0.3, roughness: 0.5 });
  const battMat = new THREE.MeshStandardMaterial({ color: 0x8d93a0, metalness: 0.72, roughness: 0.34 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.03, depthWrite: false
  });
  const basic = o => new THREE.MeshBasicMaterial(Object.assign({ toneMapped: false }, o));

  function applyFinish() {
    const f = A.FINISHES[S.config.finish];
    metal.color.set(f.color);
    metal.roughness = f.roughness;
    metal.metalness = f.metalness;
    metal2.color.set(f.secondary);
  }
  function setXray(on) {
    [metal, metal2, ceramic].forEach(m => {
      if (m.transparent !== on) {
        m.transparent = on;
        m.depthWrite = !on;
        m.needsUpdate = true;
      }
      m.opacity = on ? 0.24 : 1.0;
    });
  }

  // Canvas texture helpers
  function mkTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function mkGradient(x, w) {
    const g = x.createLinearGradient(w * 0.12, w * 0.12, w * 0.88, w * 0.88);
    g.addColorStop(0.0, '#7fe0dd');
    g.addColorStop(0.35, '#72bdf5');
    g.addColorStop(0.68, '#afa8f8');
    g.addColorStop(1.0, '#e0a0dc');
    return g;
  }
  function mkLabel(text, width, color = '#f5f2ec', size = 180, weight = 400) {
    const t = mkTex(1024, 256, (x, w, h) => {
      x.fillStyle = color;
      x.font = `${weight} ${size}px -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(text, w / 2, h / 2, w - 24);
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, width / 4), basic({ map: t, transparent: true, depthWrite: false }));
  }

  // Exact woven spirograph rosette (40 translucent overlapping gradient circles) matching Image 1
  const rosetteTex = mkTex(1024, 1024, (x, w) => {
    x.strokeStyle = mkGradient(x, w);
    x.lineWidth = 3.1;
    const k = w / 2 / 1.13;
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * PI * 2;
      x.beginPath();
      x.arc(w / 2 + Math.cos(a) * 0.312 * k, w / 2 + Math.sin(a) * 0.312 * k, 0.805 * k, 0, PI * 2);
      x.stroke();
    }
  });
  const ringGradTex = mkTex(512, 512, (x, w) => {
    x.fillStyle = mkGradient(x, w);
    x.fillRect(0, 0, w, w);
  });
  // Smooth elliptical ground shadow texture
  const shadowTex = mkTex(512, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.82)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.38)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  });

  // Geometry builders
  const ex = (shape, depth, bevel = 0.05, seg = 72) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: seg });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  const annulus = (r, ri) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, PI * 2, false);
    const h = new THREE.Path();
    h.absarc(0, 0, ri, 0, PI * 2, true);
    s.holes.push(h);
    return s;
  };
  const rrect = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const layer = (group, obj, name, z = 0, off = 0, flags = {}) => {
    obj.name = name;
    obj.position.z = z;
    Object.assign(obj.userData, { z0: z, ex: off }, flags);
    group.add(obj);
    return obj;
  };
  const mesh = (g, m) => new THREE.Mesh(g, m);
  const dims = () => {
    const p = S.params;
    return { R: p.dia / 20, RI: p.aper / 20, T: p.th / 10, HH: p.h / 20, half: p.len / 20, tol: p.tol / 10, mag: p.mag / 20 };
  };

  // Build CIRCLE +
  function buildCircle() {
    const { R, RI, T } = dims();
    const g = new THREE.Group();
    g.name = 'CIRCLE'; g.userData.pick = 'circle';
    const f = T / 2;
    layer(g, mesh(ex(annulus(R - 0.04, RI + 0.04), T - 0.04, 0.055, 96), metal), 'anneau_titane', 0, 0, { stl: 1 });
    layer(g, mesh(ex(annulus(RI + 0.14, RI), 0.06, 0.025, 96), metal2), 'lunette_interne', f + 0.055, 0.55);
    layer(g, mesh(new THREE.RingGeometry(R * 0.82, R * 0.855, 128), basic({ map: ringGradTex })), 'anneau_lumineux', f + 0.075, 1.1, { lum: 1 });
    layer(g, mesh(new THREE.CircleGeometry(RI + 0.01, 96), darkMat), 'fond_cavite', 0.02, 0);
    const ros = mesh(new THREE.PlaneGeometry((RI - 0.02) * 2.04, (RI - 0.02) * 2.04), basic({ map: rosetteTex, transparent: true, depthWrite: false }));
    layer(g, ros, 'rosace', f + 0.02, 1.85, { lum: 1, spin: 1 });

    // Central + tactile button
    const plusG = new THREE.Group();
    plusG.add(mesh(new THREE.CircleGeometry(RI * 0.41, 64), darkMat));
    const pm = basic({ color: 0xffffff });
    const barW = 0.48 * (RI / 1.12);
    const hBar = mesh(new THREE.BoxGeometry(barW, 0.042, 0.03), pm); hBar.position.z = 0.02;
    const vBar = mesh(new THREE.BoxGeometry(0.042, barW, 0.03), pm); vBar.position.z = 0.02;
    plusG.add(hBar, vBar);
    layer(g, plusG, 'commande_plus', f + 0.04, 2.65);

    layer(g, mesh(new THREE.CircleGeometry(RI, 72), glassMat), 'cristal', f + 0.11, 3.45);
    layer(g, mesh(new THREE.CylinderGeometry(RI, RI, 0.08, 72).rotateX(PI / 2), ceramic), 'plaque_arriere', -f + 0.02, -1.1, { stl: 1 });

    const coil = new THREE.Group();
    [0.54, 0.67, 0.80].forEach(r => coil.add(mesh(new THREE.TorusGeometry(r * RI / 1.12, 0.017, 10, 64), goldMat)));
    layer(g, coil, 'bobine', -f - 0.04, -1.85);

    const clip = new THREE.Group();
    const b1 = mesh(new THREE.BoxGeometry(0.5, 0.24, 0.14), metal); b1.position.set(0, 0.65, 0.03);
    const b2 = mesh(ex(rrect(0.44, 1.5, 0.2), 0.05, 0.015), metal); b2.position.set(0, -0.02, -0.07);
    clip.add(b1, b2);
    layer(g, clip, 'pince', -f - 0.14, -2.55, { clip: 1 });
    return g;
  }

  // Build AI (-1) and ME (+1) side modules
  function sideShape(s, inset) {
    const P = dims(), h = P.HH - inset, cx = s * (P.half - P.HH), fr = P.R + P.tol + inset;
    const x = Math.sqrt(Math.max(0.01, fr * fr - h * h)), a = Math.asin(Math.min(0.999, h / fr));
    const sh = new THREE.Shape();
    if (s < 0) {
      sh.moveTo(-x, h); sh.lineTo(cx, h); sh.absarc(cx, 0, h, PI / 2, PI * 1.5, false); sh.lineTo(-x, -h); sh.absarc(0, 0, fr, PI + a, PI - a, true);
    } else {
      sh.moveTo(x, -h); sh.lineTo(cx, -h); sh.absarc(cx, 0, h, -PI / 2, PI / 2, false); sh.lineTo(x, h); sh.absarc(0, 0, fr, a, -a, true);
    }
    return sh;
  }

  function buildSide(s) {
    const P = dims(), g = new THREE.Group();
    g.name = s < 0 ? 'MODULE_AI' : 'MODULE_ME';
    g.userData.pick = s < 0 ? 'ai' : 'me';
    const d = P.T - 0.12, mid = s * (P.R + P.half) / 2 + s * 0.14;
    const o = sideShape(s, 0);
    o.holes.push(sideShape(s, 0.19));
    layer(g, mesh(ex(o, d, 0.052), metal), 'cadre', 0, 0, { stl: 1 });
    layer(g, mesh(ex(sideShape(s, 0.2), d - 0.14, 0.02), ceramic), 'face', 0, 1.3, { stl: 1 });

    const lbl = mkLabel(s < 0 ? 'AI' : 'ME', 3.05, '#f5f2ec', 196, 400);
    lbl.position.x = mid;
    layer(g, lbl, 'marquage', d / 2 - 0.015, 1.34);

    const bk = mkLabel(s < 0 ? 'AIME AI' : 'AIME ME', 1.65, '#8c877f', 102, 500);
    bk.rotation.y = PI; bk.position.x = mid;
    layer(g, bk, 'gravure_arriere', -d / 2 - 0.06, -1.9);

    // Internal layers (visible in exploded or X-ray)
    const pcb = new THREE.Group();
    const b = (w, h, z, m, px, py = 0) => { const bm = mesh(new THREE.BoxGeometry(w, h, z), m); bm.position.set(px, py, 0); return bm; };
    pcb.add(b(1.7, 1.38, 0.05, pcbMat, mid), b(0.4, 0.4, 0.09, darkMat, mid - 0.35, 0.25), b(0.3, 0.3, 0.09, darkMat, mid + 0.4, -0.3));
    layer(g, pcb, 'carte', -0.04, -0.9, { inside: 1 });

    const bt = new THREE.Group();
    const bm = mesh(ex(rrect(1.25, 0.72, 0.15), 0.18, 0.03), battMat);
    bm.position.set(mid, -0.08, 0); bt.add(bm);
    layer(g, bt, 'batterie', 0.05, 0.38, { inside: 1 });

    const nfc = new THREE.Group();
    [0.48, 0.59, 0.70].forEach(r => { const t = mesh(new THREE.TorusGeometry(r, 0.014, 8, 48), goldMat); t.position.x = mid; nfc.add(t); });
    layer(g, nfc, 'antenne_nfc', 0.1, 2.2, { inside: 1 });

    const cn = new THREE.Group(), cx = s * (P.R + P.tol + 0.1);
    [-0.55, 0.55].forEach(y => {
      const mg = mesh(new THREE.CylinderGeometry(P.mag, P.mag, 0.14, 24).rotateZ(PI / 2), magnetMat);
      mg.position.set(cx, y, 0); cn.add(mg);
    });
    [-0.18, 0, 0.18].forEach(y => {
      const pg = mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.16, 12).rotateZ(PI / 2), goldMat);
      pg.position.set(cx - s * 0.06, y, 0); cn.add(pg);
    });
    layer(g, cn, 'aimants_pogo', 0, 0, { inside: 1 });
    return g;
  }

  // Build interchangeable SKILL link
  function buildSkill(def) {
    const g = new THREE.Group();
    g.name = 'SKILL_' + def.id;
    g.userData.pick = def.id;
    const d = dims().T - 0.08;
    const o = rrect(0.84, 2.1, 0.26);
    o.holes.push(rrect(0.65, 1.9, 0.18));
    layer(g, mesh(ex(o, d, 0.035, 24), metal), 'cadre', 0, 0, { stl: 1 });
    layer(g, mesh(ex(rrect(0.67, 1.92, 0.18), d - 0.08, 0.012, 24), ceramic), 'coeur', 0, 0.8, { stl: 1 });
    const bar = mesh(new THREE.BoxGeometry(0.32, 0.055, 0.02), basic({ color: def.color }));
    bar.position.y = 0.66;
    layer(g, bar, 'voyant', d / 2, 0.85);
    const t = mkTex(256, 256, x => {
      x.scale(8, 8); x.translate(4, 4);
      x.strokeStyle = def.color; x.lineWidth = 1.6; x.lineCap = x.lineJoin = 'round';
      x.stroke(new Path2D(def.svg));
    });
    layer(g, mesh(new THREE.PlaneGeometry(0.66, 0.66), basic({ map: t, transparent: true, depthWrite: false })), 'pictogramme', d / 2 + 0.012, 0.85);
    [-1, 1].forEach((s, i) => {
      const m = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16).rotateZ(PI / 2), magnetMat);
      m.position.x = s * 0.43;
      layer(g, m, 'aimant_' + i, 0, 0);
    });
    return g;
  }

  // Root & extra context scenes
  const root = new THREE.Group();
  scene.add(root);

  const shadow = mesh(new THREE.PlaneGeometry(1, 1), basic({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -0.15;
  scene.add(shadow);

  // Sleek charging dock
  const dockGroup = new THREE.Group();
  const dockBase = mesh(ex(rrect(10.6, 0.56, 0.24), 2.3, 0.08, 24), ceramic);
  dockBase.position.y = -1.68;
  const dockTrim = mesh(ex(rrect(10.8, 0.1, 0.04), 2.4, 0.02, 24), metal);
  dockTrim.position.y = -1.42;
  const dockGlow = mesh(new THREE.PlaneGeometry(4.2, 0.08), basic({ map: ringGradTex, transparent: true, opacity: 0.9 }));
  dockGlow.position.set(0, -1.36, 1.15);
  dockGroup.add(dockBase, dockTrim, dockGlow);
  root.add(dockGroup);

  // Sculpted 3-generation human bust silhouettes (LatheGeometry, refined & warm)
  const collar = new THREE.Group();
  root.add(collar);
  function buildBust(scale, labelText) {
    const g = new THREE.Group();
    const bustMat = new THREE.MeshStandardMaterial({ color: 0x262934, metalness: 0.18, roughness: 0.62, envMapIntensity: 0.55 });
    const profile = [
      new THREE.Vector2(0.0, -3.1),
      new THREE.Vector2(1.85, -3.1),
      new THREE.Vector2(1.75, -1.8),
      new THREE.Vector2(1.45, -0.7),
      new THREE.Vector2(0.55, -0.25),
      new THREE.Vector2(0.45, 0.55),
      new THREE.Vector2(0.75, 0.95),
      new THREE.Vector2(0.86, 1.55),
      new THREE.Vector2(0.72, 2.2),
      new THREE.Vector2(0.32, 2.58),
      new THREE.Vector2(0.0, 2.66)
    ];
    const geo = new THREE.LatheGeometry(profile, 48);
    const body = mesh(geo, bustMat);
    body.scale.set(scale, scale, scale * 0.68);
    g.add(body);

    // Clip-on AIME CIRCLE badge glowing at the collar
    const badge = new THREE.Group();
    badge.position.set(0.32 * scale, -0.68 * scale, 0.92 * scale);
    badge.add(mesh(new THREE.TorusGeometry(0.30, 0.085, 16, 48), metal));
    badge.add(mesh(new THREE.RingGeometry(0.22, 0.255, 48), basic({ map: ringGradTex })));
    badge.add(mesh(new THREE.CircleGeometry(0.21, 32), darkMat));
    g.add(badge);

    const lbl = mkLabel(labelText, 3.6, '#d4cfc7', 96, 500);
    lbl.position.set(0, -3.7 * scale, 0.6);
    g.add(lbl);
    return g;
  }
  const b1 = buildBust(0.92, 'Jeune adulte'); b1.position.set(-5.0, 0.1, -1.4); b1.rotation.y = 0.22;
  const b2 = buildBust(1.06, 'Adulte'); b2.position.set(0, 0.1, -1.0);
  const b3 = buildBust(0.98, 'Senior'); b3.position.set(5.0, 0.1, -1.4); b3.rotation.y = -0.22;
  collar.add(b1, b2, b3);

  // Bracelet filler links
  const fillers = new THREE.Group();
  root.add(fillers);
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    g.add(mesh(ex(rrect(0.84, 2.08, 0.26), 0.28, 0.032, 18), metal2));
    g.add(mesh(ex(rrect(0.64, 1.88, 0.18), 0.34, 0.01, 18), ceramic));
    fillers.add(g);
  }

  // Radial 3D links, 144 tick dial & 12 interactive instrument badges
  const radialGroup = new THREE.Group();
  root.add(radialGroup);
  const instMeshes = [];
  function buildRadialDecor() {
    while (radialGroup.children.length) {
      const ch = radialGroup.children.pop();
      ch.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    instMeshes.length = 0;

    // 144 ticks dial around CIRCLE +
    const pts = [];
    for (let i = 0; i < 144; i++) {
      const a = i / 144 * PI * 2, r0 = 2.05, r1 = i % 12 === 0 ? 2.34 : 2.18;
      pts.push(Math.cos(a) * r0, Math.sin(a) * r0, -0.1, Math.cos(a) * r1, Math.sin(a) * r1, -0.1);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    radialGroup.add(new THREE.LineSegments(tickGeo, new THREE.LineBasicMaterial({ color: 0xc4bcb0, transparent: true, opacity: 0.72 })));

    // Outer orbital ring
    radialGroup.add(mesh(new THREE.RingGeometry(4.36, 4.4, 128), basic({ color: 0x72bdf5, transparent: true, opacity: 0.22 })));

    // 12 Wedding instruments arranged on lower arc
    const insts = A.WEDDING_INSTRUMENTS;
    insts.forEach((inst, i) => {
      const a = (196 + i * (148 / (insts.length - 1))) * PI / 180;
      const r = i % 2 ? 5.75 : 4.55;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -2.0, -0.4), new THREE.Vector3(x, y, -0.4)]);
      radialGroup.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x72bdf5, transparent: true, opacity: 0.22 })));

      const dotG = new THREE.Group();
      dotG.position.set(x, y, 0);
      dotG.userData.pick = inst.id;
      const ring = mesh(new THREE.RingGeometry(0.18, 0.24, 32), basic({ color: i === 11 ? 0xe6c48a : 0x72bdf5 }));
      const core = mesh(new THREE.CircleGeometry(0.18, 24), darkMat);
      const t = mkLabel(inst.name, 2.35, i === 11 ? '#e6c48a' : '#cfd6e4', 86, 500);
      t.position.set(0, -0.42, 0.05);
      dotG.add(core, ring, t);
      radialGroup.add(dotG);
      instMeshes.push(dotG);
    });
  }
  buildRadialDecor();

  let circle, ai, me, skills = {};
  function clearObj(o) {
    if (!o) return;
    o.traverse(c => { if (c.geometry) c.geometry.dispose(); });
    if (o.parent) o.parent.remove(o);
  }
  function rebuild() {
    clearObj(circle); clearObj(ai); clearObj(me);
    Object.values(skills).forEach(clearObj);
    circle = buildCircle();
    ai = buildSide(-1);
    me = buildSide(1);
    skills = {};
    A.SKILLS.forEach(d => {
      skills[d.id] = buildSkill(d);
      skills[d.id].visible = false;
      root.add(skills[d.id]);
    });
    root.add(circle, ai, me);
    buildNotes();
  }

  // Technical annotations for exploded / X-ray view
  const notesHost = document.getElementById('notes');
  let noteAnchors = [];
  function buildNotes() {
    notesHost.innerHTML = '';
    noteAnchors = [];
    const P = dims();
    const add = (g, name, x, y, text) => {
      const obj = g.getObjectByName(name);
      if (!obj) return;
      const el = document.createElement('span');
      el.textContent = text;
      notesHost.appendChild(el);
      noteAnchors.push({ obj, x, y, el });
    };
    add(circle, 'cristal', 0.25, 1.0, 'Cristal');
    add(circle, 'commande_plus', 0.12, 0.22, 'Commande tactile +');
    add(circle, 'rosace', 0.55, -0.78, 'Rosace tissée');
    add(circle, 'bobine', -0.45, 0.72, 'Bobine (hyp.)');
    add(circle, 'pince', 0, -0.82, 'Pince arrière');
    add(ai, 'carte', -P.half / 2 - 1.0, 0.72, 'Carte · BLE (hyp.)');
    add(me, 'batterie', P.half / 2 + 1.0, -0.4, 'Batterie (hyp.)');
    add(me, 'antenne_nfc', P.half / 2 + 1.0, 0.75, 'Antenne NFC (hyp.)');
  }

  // Camera & orbit controller
  const orbit = { yaw: 0, pitch: 0, zoom: 1 };
  const cam = { yaw: 0, pitch: 0, dist: 24, x: 0, y: 0, dx: 0, dy: 0 };
  let explodeMix = 0, firstFrame = true, pointer = { x: 0, y: 0 };

  function lerpObj(o, x, y, z, s = 1, ry = 0, show = true, k = 1) {
    const q = o.visible ? k : 1;
    o.visible = show;
    if (!show) return;
    o.position.x += (x - o.position.x) * q;
    o.position.y += (y - o.position.y) * q;
    o.position.z += (z - o.position.z) * q;
    o.scale.setScalar(o.scale.x + (s - o.scale.x) * q);
    o.rotation.y += (ry - o.rotation.y) * q;
  }

  function cameraPreset() {
    const view = S.ui.view, camName = S.ui.cam, asm = S.ui.asm, isStory = S.ui.mode === 'story';
    const P = dims();
    const chain = S.config.chain.length ? S.config.chain : (isStory && ['skills', 'chains', 'bracelet'].includes(camName) ? ['music', 'create', 'organize'] : S.config.chain);
    const spread = chain.length ? chain.length * 0.96 + 0.36 : 0;
    let hw = P.half + spread / 2 + (asm === 'separated' ? 1.15 : asm === 'exploded' ? 1.6 : 0) + 0.35;
    let hh = 2.05, cx = -spread / 2, cy = -0.1, yaw = 0, pitch = 0, distBoost = 0;

    if (asm === 'exploded') { hh = 3.0; yaw = 0.62; pitch = 0.18; hw *= 0.92; }
    if (view === 'circle') { hw = hh = asm === 'exploded' ? 3.2 : 1.95; cx = cy = 0; if (asm === 'exploded') yaw = 0.95; }
    if (view === 'radial') { hw = 7.4; hh = 6.2; cx = 0; cy = -0.35; }
    if (view === 'bracelet') { hw = 6.4; hh = 4.2; cx = 0; cy = 0; pitch = 0.54; distBoost = 4.5; }
    if (view === 'collar') { hw = 7.8; hh = 4.1; cx = 0; cy = -0.45; pitch = 0.08; }
    if (view === 'dock') { hh = 2.65; cy = -0.35; pitch = 0.2; yaw = -0.26; }

    // Story macro camera choreography
    if (isStory) {
      if (camName === 'macro-rosette') { hw = 2.1; hh = 1.7; cx = -0.9; cy = 0; yaw = 0.28; pitch = -0.06; }
      else if (camName === 'macro-ai') { hw = 3.2; hh = 2.2; cx = -P.half * 0.58; cy = 0; yaw = -0.34; pitch = 0.08; }
      else if (camName === 'macro-me') { hw = 3.2; hh = 2.2; cx = P.half * 0.52; cy = 0; yaw = 0.34; pitch = 0.06; }
    } else {
      // Studio camera preset buttons
      if (camName === 'back') { yaw = PI; pitch = 0.04; }
      else if (camName === 'top') { yaw = 0; pitch = 1.18; }
      else if (camName === 'side') { yaw = PI / 2; pitch = 0.05; }
      else if (camName === '34') { yaw = 0.58; pitch = 0.26; }
    }

    return { hw, hh, cx, cy, yaw, pitch, distBoost, spread };
  }

  function frame(now, dt) {
    const k = firstFrame || reduced ? 1 : 1 - Math.exp(-dt * 6.5);
    firstFrame = false;

    const P = dims();
    const view = S.ui.view, asm = S.ui.asm, isStory = S.ui.mode === 'story';
    const exploded = asm === 'exploded';
    const gap = asm === 'separated' ? 1.12 : exploded ? 1.55 : 0;
    explodeMix += ((exploded ? 1 : 0) - explodeMix) * k;
    setXray(S.ui.xray);

    // Subtle organic rotation of the woven rosette when illuminated
    const ros = circle.getObjectByName('rosace');
    if (ros && S.config.rosette && !reduced) ros.rotation.z = now * 0.00018;
    rosetteGlow.intensity = S.config.rosette ? 1.3 + Math.sin(now * 0.002) * 0.25 : 0.0;

    // Preview chain in story for visual richness if user hasn't picked any yet
    const chain = S.config.chain.length
      ? S.config.chain
      : (isStory && ['skills', 'chains', 'bracelet'].includes(S.ui.cam) ? ['music', 'create', 'organize'] : S.config.chain);
    const n = chain.length;
    const spread = n ? n * 0.96 + 0.36 : 0;
    const cap = view === 'capsule' || view === 'dock';
    const BR = 5.6, sideC = (P.R + P.half) / 2;

    // Position AI and ME
    if (cap) {
      lerpObj(ai, -gap - spread, 0, 0, 1, 0, true, k);
      lerpObj(me, gap, 0, 0, 1, 0, true, k);
    } else if (view === 'radial') {
      lerpObj(ai, -4.4 + sideC * 0.45, 0, 0, 0.46, 0, true, k);
      lerpObj(me, 4.4 - sideC * 0.45, 0, 0, 0.46, 0, true, k);
    } else if (view === 'bracelet') {
      [-1, 1].forEach(s => {
        const a = s * 0.66, c = s * sideC * 0.55;
        const o = s < 0 ? ai : me;
        lerpObj(o, BR * Math.sin(a) - c * Math.cos(a), 0, BR * Math.cos(a) - BR + c * Math.sin(a), 0.55, a, true, k);
      });
    } else {
      lerpObj(ai, -4, 0, 0, 1, 0, false, k);
      lerpObj(me, 4, 0, 0, 1, 0, false, k);
    }

    // Position CIRCLE +
    lerpObj(circle, 0, view === 'collar' ? -0.55 : 0, view === 'bracelet' ? 0.15 : 0, view === 'collar' ? 0.5 : 1, 0, view !== 'collar', k);

    // Position Skill links
    A.SKILLS.forEach(def => {
      const o = skills[def.id];
      if (!o) return;
      const i = chain.indexOf(def.id);
      if (i < 0 || view === 'circle' || view === 'collar') { o.visible = false; return; }
      if (!o.visible) { o.position.set(-P.R - 1.2, 2.8, 1.2); o.visible = true; }
      if (cap) {
        lerpObj(o, -(P.R + 0.55 + i * 0.96 + (asm !== 'assembled' ? 0.22 * (i + 1) : 0)), 0, 0, 1, 0, true, k);
      } else if (view === 'radial') {
        const ang = (180 - (i + 1) * (180 / (n + 1))) * PI / 180;
        lerpObj(o, Math.cos(ang) * 4.4, Math.sin(ang) * 4.4, 0, 0.9, 0, true, k);
      } else if (view === 'bracelet') {
        const ang = 1.1 + i * (PI * 2 - 2.2) / 15;
        lerpObj(o, -BR * Math.sin(ang), 0, BR * Math.cos(ang) - BR, 1.22, -ang, true, k);
      }
    });

    // Filler links for bracelet
    fillers.visible = view === 'bracelet';
    if (fillers.visible) {
      fillers.children.forEach((g, i) => {
        const a = 1.1 + i * (PI * 2 - 2.2) / 15;
        g.visible = i >= n;
        g.scale.setScalar(1.2);
        g.position.set(-BR * Math.sin(a), 0, BR * Math.cos(a) - BR);
        g.rotation.y = -a;
      });
    }

    // Exploded internal layers & luminous toggle
    [circle, ai, me, ...Object.values(skills)].forEach(g => {
      g.children.forEach(c => {
        if (c.userData.z0 === undefined) return;
        c.position.z = c.userData.z0 + c.userData.ex * explodeMix;
        if (c.userData.inside) c.visible = explodeMix > 0.05 || S.ui.xray;
        if (c.userData.clip) c.visible = exploded || view === 'circle';
        if (c.userData.lum) c.visible = S.config.rosette;
      });
    });

    // Scene props visibility
    dockGroup.visible = view === 'dock';
    collar.visible = view === 'collar';
    radialGroup.visible = view === 'radial';
    shadow.visible = view === 'capsule' && !exploded && !S.ui.xray;
    shadow.position.set(-spread / 2, -2.02, -0.2);
    shadow.scale.set((P.half + spread / 2 + gap + 0.4) * 2.1, 1.25, 1);

    // Camera framing
    const pr = cameraPreset();
    const t = Math.tan(camera.fov * PI / 360);
    // Account for right control panel offset in Studio/Engineering mode
    const rightPad = (!isStory && !S.ui.zen && innerWidth > 900) ? 140 : 0;
    const availW = Math.max(240, innerWidth - rightPad * 2);
    const dist = Math.max(pr.hw / (t * camera.aspect * (availW / innerWidth)), pr.hh / (t * 0.78)) + pr.distBoost + 0.8;

    let targetYaw = pr.yaw + orbit.yaw;
    let targetPitch = pr.pitch + orbit.pitch;
    if (isStory && !reduced) {
      targetYaw += Math.sin(now * 0.0004) * 0.05 + pointer.x * 0.06;
      targetPitch += pointer.y * 0.035;
    }

    cam.yaw += (targetYaw - cam.yaw) * k;
    cam.pitch += (targetPitch - cam.pitch) * k;
    cam.dist += (dist * orbit.zoom - cam.dist) * k;
    cam.x += (pr.cx - cam.x) * k;
    cam.y += (pr.cy - cam.y) * k;
    cam.dx += ((rightPad ? -rightPad * 0.9 : 0) - cam.dx) * k;

    const tz = view === 'bracelet' ? -BR : 0;
    camera.position.set(
      cam.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      cam.y + Math.sin(cam.pitch) * cam.dist,
      tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist
    );
    camera.lookAt(cam.x, cam.y, tz);
    camera.setViewOffset(innerWidth, innerHeight, -cam.dx, 0, innerWidth, innerHeight);

    renderer.render(scene, camera);

    // Floating technical callouts in exploded / X-ray view
    const showNotes = view === 'capsule' && (explodeMix > 0.82 || (S.ui.xray && !isStory));
    notesHost.style.opacity = showNotes ? '1' : '0';
    if (showNotes) {
      const v = new THREE.Vector3();
      noteAnchors.forEach(a => {
        a.obj.parent.updateWorldMatrix(true, true);
        v.set(a.x, a.y, a.obj.position.z);
        a.obj.parent.localToWorld(v);
        v.project(camera);
        const sx = Math.min(Math.max(10, (v.x + 1) / 2 * innerWidth), innerWidth - a.el.offsetWidth - 14);
        const sy = Math.min(Math.max(66, (1 - v.y) / 2 * innerHeight - 10), innerHeight - 86);
        a.el.style.transform = `translate(${sx}px,${sy}px)`;
      });
    }
  }

  // Interaction: orbit, zoom, raycast click to inspect AI / ME / CIRCLE + / SKILL / Wedding instruments
  const ray = new THREE.Raycaster();
  let drag = null;
  renderer.domElement.addEventListener('pointerdown', ev => {
    drag = { x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY };
  });
  window.addEventListener('pointermove', ev => {
    pointer.x = ev.clientX / innerWidth * 2 - 1;
    pointer.y = ev.clientY / innerHeight * 2 - 1;
    if (!drag) return;
    orbit.yaw -= (ev.clientX - drag.x) * 0.007;
    if (S.ui.mode !== 'story') orbit.pitch = Math.max(-1.25, Math.min(1.25, orbit.pitch + (ev.clientY - drag.y) * 0.006));
    drag.x = ev.clientX; drag.y = ev.clientY;
  });
  window.addEventListener('pointerup', ev => {
    if (!drag) return;
    const moved = Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy);
    drag = null;
    if (moved < 6 && S.ui.mode !== 'story') {
      ray.setFromCamera({ x: ev.clientX / innerWidth * 2 - 1, y: -(ev.clientY / innerHeight) * 2 + 1 }, camera);
      const targets = [circle, ai, me, ...Object.values(skills), ...(radialGroup.visible ? instMeshes : [])].filter(o => o && o.visible);
      const hits = ray.intersectObjects(targets, true);
      if (hits.length) {
        let o = hits[0].object;
        while (o && !o.userData.pick) o = o.parent;
        if (o && o.userData.pick) {
          S.ui.selected = o.userData.pick;
          A.emit('select', o.userData.pick);
        }
      }
    }
  });
  window.addEventListener('pointercancel', () => drag = null);
  renderer.domElement.addEventListener('wheel', ev => {
    if (S.ui.mode === 'story') return;
    ev.preventDefault();
    orbit.zoom = Math.max(0.42, Math.min(2.2, orbit.zoom * (1 + ev.deltaY * 0.001)));
  }, { passive: false });
  window.addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  });

  // Exporters
  window.AIME_EXPORT_GLB = async () => {
    try {
      const g = new THREE.Group();
      g.name = 'AIME_CAPSULE';
      const c = buildCircle(), l = buildSide(-1), r = buildSide(1);
      const n = S.config.chain.length;
      l.position.x = -(n ? n * 0.96 + 0.36 : 0);
      g.add(c, l, r);
      S.config.chain.forEach((id, i) => {
        const sk = buildSkill(A.skill(id));
        sk.position.x = -(dims().R + 0.55 + i * 0.96);
        g.add(sk);
      });
      g.scale.setScalar(0.01);
      const bin = await new GLTFExporter().parseAsync(g, { binary: true });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bin], { type: 'model/gltf-binary' }));
      a.download = 'aime_capsule.glb';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      A.toast('Modèle 3D GLB exporté.');
    } catch (e) {
      A.toast('Export GLB impossible : ' + e.message);
    }
  };
  window.AIME_EXPORT_STL = () => {
    try {
      const g = new THREE.Group();
      const c = buildCircle(), l = buildSide(-1), r = buildSide(1);
      l.position.x = -0.3; r.position.x = 0.3;
      g.add(c, l, r);
      g.scale.setScalar(10);
      const buf = new STLExporter().parse(g, { binary: true });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([buf], { type: 'application/octet-stream' }));
      a.download = 'aime_capsule_mm.stl';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      A.toast('Fichier STL (mm) exporté.');
    } catch (e) {
      A.toast('Export STL impossible : ' + e.message);
    }
  };

  // React to state events
  A.on(type => {
    if (type === 'finish' || type === 'reset') applyFinish();
    if (type === 'param' || type === 'reset') rebuild();
    if (type === 'cam' || type === 'view' || type === 'reset') { orbit.yaw = 0; orbit.pitch = 0; orbit.zoom = 1; }
  });

  applyFinish();
  rebuild();
  A.has3d = true;
  document.documentElement.classList.add('has3d');

  let last = performance.now();
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) frame(now, dt);
  });
}
