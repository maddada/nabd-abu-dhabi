import { initScene } from "./scene.js";
import { initConsole } from "./app.js";

const scene = initScene(document.getElementById("bg-canvas"));

// Drive the 3D formation morph from page scroll progress (cinematic section only).
const cinema = document.getElementById("cinema");
function onScroll() {
  const rect = cinema.getBoundingClientRect();
  const total = cinema.offsetHeight - window.innerHeight;
  const p = Math.min(1, Math.max(0, -rect.top / total));
  scene.setProgress(p);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Cinematic act reveals via IntersectionObserver (GSAP-free, reliable).
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); });
}, { threshold: 0.35 });
document.querySelectorAll(".act").forEach((a) => io.observe(a));

// Progress dots
const dots = document.querySelectorAll(".dot");
const acts = [...document.querySelectorAll(".act")];
const dotIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      const i = acts.indexOf(e.target);
      dots.forEach((d, di) => d.classList.toggle("on", di === i));
    }
  });
}, { threshold: 0.6 });
acts.forEach((a) => dotIo.observe(a));

// Boot the interactive console once Leaflet is present.
function boot() {
  if (window.L) initConsole();
  else setTimeout(boot, 120);
}
boot();

// Smooth-scroll CTA
document.querySelectorAll("[data-scroll-to]").forEach((b) =>
  b.addEventListener("click", () =>
    document.querySelector(b.dataset.scrollTo)?.scrollIntoView({ behavior: "smooth" })));

// Loader fade
window.addEventListener("load", () => document.body.classList.add("ready"));
setTimeout(() => document.body.classList.add("ready"), 2500);
