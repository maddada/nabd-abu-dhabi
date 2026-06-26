// Cinematic 3D backdrop: a living "city intelligence constellation".
// Particles morph between a globe, a city grid, and a data cloud as the user scrolls.
import * as THREE from "three";

export function initScene(canvas) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040a18, 0.06);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  const COUNT = reduced ? 1400 : 3200;
  // Three target formations per particle: globe, grid (city), cloud (data).
  const globe = new Float32Array(COUNT * 3);
  const grid = new Float32Array(COUNT * 3);
  const cloud = new Float32Array(COUNT * 3);
  const current = new Float32Array(COUNT * 3);

  const side = Math.ceil(Math.sqrt(COUNT));
  for (let i = 0; i < COUNT; i++) {
    // Globe
    const phi = Math.acos(1 - (2 * (i + 0.5)) / COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 6;
    globe[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    globe[i * 3 + 1] = r * Math.cos(phi);
    globe[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    // City grid (flat plane, slight height noise = buildings)
    const gx = (i % side) - side / 2;
    const gz = Math.floor(i / side) - side / 2;
    grid[i * 3] = gx * 0.42;
    grid[i * 3 + 1] = -3 + Math.random() * Math.random() * 3.2;
    grid[i * 3 + 2] = gz * 0.42;
    // Data cloud
    cloud[i * 3] = (Math.random() - 0.5) * 22;
    cloud[i * 3 + 1] = (Math.random() - 0.5) * 13;
    cloud[i * 3 + 2] = (Math.random() - 0.5) * 14;
    // start at globe
    current[i * 3] = globe[i * 3];
    current[i * 3 + 1] = globe[i * 3 + 1];
    current[i * 3 + 2] = globe[i * 3 + 2];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(current, 3));

  // Color gradient cyan -> violet for "intelligence" feel.
  const colors = new Float32Array(COUNT * 3);
  const cA = new THREE.Color(0x38bdf8);
  const cB = new THREE.Color(0xc084fc);
  for (let i = 0; i < COUNT; i++) {
    const c = cA.clone().lerp(cB, Math.random());
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const sprite = makeGlowSprite();
  const mat = new THREE.PointsMaterial({
    size: 0.14, map: sprite, vertexColors: true, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Faint connecting lines for the "network" hint.
  const lineGeo = new THREE.BufferGeometry();
  const lineCount = reduced ? 60 : 140;
  const linePos = new Float32Array(lineCount * 6);
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x1e6fb0, transparent: true, opacity: 0.18 });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  let progress = 0;        // 0..1 scroll through the cinematic story
  let targetProgress = 0;
  const pointer = { x: 0, y: 0 };

  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5);
    pointer.y = (e.clientY / window.innerHeight - 0.5);
  });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function formationAt(p) {
    // 0.0-0.33 globe, 0.33-0.66 city grid, 0.66-1.0 data cloud
    if (p < 0.4) return { from: globe, to: grid, t: smooth(map(p, 0.18, 0.4)) };
    if (p < 0.78) return { from: grid, to: grid, t: 0 };
    return { from: grid, to: cloud, t: smooth(map(p, 0.78, 1.0)) };
  }
  function map(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); }
  function smooth(t) { return t * t * (3 - 2 * t); }

  const clock = new THREE.Clock();

  function render() {
    progress = lerp(progress, targetProgress, 0.07);
    const t = clock.getElapsedTime();
    const f = formationAt(progress);
    const pos = geo.attributes.position.array;
    const wobble = reduced ? 0 : 0.12;
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const tx = lerp(f.from[ix], f.to[ix], f.t);
      const ty = lerp(f.from[ix + 1], f.to[ix + 1], f.t);
      const tz = lerp(f.from[ix + 2], f.to[ix + 2], f.t);
      pos[ix] = lerp(pos[ix], tx, 0.08) + Math.sin(t + i) * wobble * 0.02;
      pos[ix + 1] = lerp(pos[ix + 1], ty, 0.08) + Math.cos(t + i * 0.5) * wobble * 0.02;
      pos[ix + 2] = lerp(pos[ix + 2], tz, 0.08);
    }
    geo.attributes.position.needsUpdate = true;

    // refresh a few network lines
    const lp = lineGeo.attributes.position.array;
    for (let l = 0; l < lineCount; l++) {
      if (Math.random() > 0.03) continue;
      const a = (Math.random() * COUNT | 0) * 3;
      const b = (Math.random() * COUNT | 0) * 3;
      lp[l * 6] = pos[a]; lp[l * 6 + 1] = pos[a + 1]; lp[l * 6 + 2] = pos[a + 2];
      lp[l * 6 + 3] = pos[b]; lp[l * 6 + 4] = pos[b + 1]; lp[l * 6 + 5] = pos[b + 2];
    }
    lineGeo.attributes.position.needsUpdate = true;

    points.rotation.y = t * 0.04 + progress * Math.PI * 0.6;
    points.rotation.x = lerp(points.rotation.x, progress * 0.5, 0.05);
    lines.rotation.copy(points.rotation);

    // camera dolly + subtle parallax
    const zoom = lerp(12, 9, smooth(progress));
    camera.position.x = lerp(camera.position.x, pointer.x * 1.6, 0.05);
    camera.position.y = lerp(camera.position.y, -pointer.y * 1.2, 0.05);
    camera.position.z = lerp(camera.position.z, zoom, 0.05);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(render);
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();
  render();

  return {
    setProgress(p) { targetProgress = Math.min(1, Math.max(0, p)); },
  };
}

function makeGlowSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(180,220,255,0.9)");
  g.addColorStop(0.6, "rgba(80,150,240,0.25)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}
