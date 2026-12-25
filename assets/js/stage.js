// Drives the opening flight: scroll position -> camera, breaches and readout.
import * as THREE from "three";
import { COLORS, createCity, towerHeight, towerPosition } from "./city.js";

const FLIGHT = [0.06, 0.9]; // share of the scroll track spent visiting towers
const TRAVEL = 0.5; // share of each stop spent flying there; the rest is the breach
const FOV = 42;
const DAMPING = 6;
const MAX_PIXEL_RATIO = 1.5;
const MIN_PIXEL_RATIO = 0.75;
const SLOW_FRAME_MS = 24;
const TOO_SLOW_MS = 70; // a single frame slower than this can never feel smooth
const SCRAMBLE_MS = 380;
const GLYPHS = "01<>/\\#$%&*+=?";

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const span = (p, [from, to]) => clamp01((p - from) / (to - from));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

function readCves() {
  return [...document.querySelectorAll(".record")]
    .map((el) => ({
      ...el.dataset,
      score: Number(el.dataset.score),
      product: el.querySelector(".record-product").textContent,
      flaw: el.querySelector(".record-flaw").textContent,
    }))
    .sort((a, b) => a.score - b.score);
}

/** One camera position and one point to look at for the opening, each tower, and the finale. */
function createFlightPlan(cves, depth) {
  const eyes = [new THREE.Vector3(0, 17, 52)];
  const looks = [new THREE.Vector3(0, 13.5, -40)];
  cves.forEach((cve, i) => {
    const { x, z } = towerPosition(i);
    const height = towerHeight(cve.score);
    eyes.push(new THREE.Vector3(-x * 0.55, 4.2 + height * 0.35, z + 18));
    looks.push(new THREE.Vector3(x, height * 0.52, z));
  });
  // Climb first, then turn around over the whole path.
  eyes.push(new THREE.Vector3(-4, 44, -depth + 6));
  looks.push(new THREE.Vector3(4, 4, -depth - 30));
  eyes.push(new THREE.Vector3(0, 96, -depth - 78));
  looks.push(new THREE.Vector3(0, 0, -depth * 0.62));
  return { eye: new THREE.CatmullRomCurve3(eyes), look: new THREE.CatmullRomCurve3(looks), last: eyes.length - 1 };
}

function scramble(element, text) {
  const started = performance.now();
  element.scrambleId = (element.scrambleId || 0) + 1;
  const run = element.scrambleId;
  const step = (now) => {
    if (element.scrambleId !== run) return;
    const settled = Math.floor(clamp01((now - started) / SCRAMBLE_MS) * text.length);
    const noise = [...text.slice(settled)].map((c) => (c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]));
    element.textContent = text.slice(0, settled) + noise.join("");
    if (settled < text.length) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function createReadout(root, cves) {
  const readout = root.querySelector(".readout");
  const part = (name) => readout.querySelector(`.readout-${name}`);
  const parts = { count: part("count"), score: part("score"), product: part("product"), flaw: part("flaw"), entry: part("entry"), result: part("result"), state: part("state") };
  const lock = root.querySelector(".lock");
  let shown = -1;
  let wasOwned = null;

  return (index, hack) => {
    const cve = cves[index];
    if (index !== shown) {
      shown = index;
      wasOwned = null;
      readout.dataset.severity = cve.severity;
      lock.dataset.severity = cve.severity;
      parts.count.textContent = cve.id;
      parts.score.textContent = cve.score.toFixed(1);
      parts.flaw.textContent = cve.flaw;
      parts.entry.textContent = cve.entry;
      parts.result.textContent = cve.result;
      scramble(parts.product, cve.product);
    }
    const owned = hack >= 1;
    if (owned === wasOwned) return;
    wasOwned = owned;
    [readout, lock].forEach((el) => el.classList.toggle("is-owned", owned));
    parts.state.textContent = owned ? "Broken" : "Testing";
  };
}

/** Keep the corner brackets wrapped around the tower on screen. */
function createLockOn(root, view, camera) {
  const element = root.querySelector(".lock");
  const corner = new THREE.Vector3();
  return (tower, visible) => {
    element.classList.toggle("is-on", visible);
    if (!visible) return;
    const xs = [];
    const ys = [];
    [-2, 2].forEach((x) => [0, tower.height].forEach((y) => [-2, 2].forEach((z) => {
      corner.set(x, y, z).add(tower.group.position).project(camera);
      xs.push((corner.x * 0.5 + 0.5) * view.width);
      ys.push((0.5 - corner.y * 0.5) * view.height);
    })));
    const pad = 14;
    const [left, top] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
    element.style.transform = `translate(${left}px, ${top}px)`;
    element.style.width = `${Math.max(...xs) - left + pad}px`;
    element.style.height = `${Math.max(...ys) - top + pad}px`;
  };
}

/** Time a few real frames; reading a pixel back forces the graphics card to finish each one. */
function measureFrame(renderer, draw) {
  const gl = renderer.getContext();
  const pixel = new Uint8Array(4);
  const times = Array.from({ length: 4 }, () => {
    const started = performance.now();
    draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return performance.now() - started;
  });
  return Math.min(...times.slice(1)); // the first frame also compiles the shaders
}

export async function startStage(root) {
  const canvas = root.querySelector("canvas");
  const cves = readCves();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(COLORS.night);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 700);
  const city = createCity(cves);
  scene.add(city.group);

  const plan = createFlightPlan(cves, city.depth);
  const view = { width: 1, height: 1, portrait: false, ratio: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO) };
  const state = { target: 0, current: 0, pointerX: 0, pointerY: 0, tiltX: 0, tiltY: 0, visible: true, running: false, last: 0, slow: 0 };
  const captions = [...root.querySelectorAll("[data-from]")];
  const showReadout = createReadout(root, cves);
  const lockOn = createLockOn(root, view, camera);
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();

  /** Turn scroll progress into: which stop, how far along the flight, how breached. */
  function locate(p) {
    const stops = span(p, FLIGHT) * cves.length;
    const index = Math.min(cves.length - 1, Math.floor(stops));
    const within = stops - index;
    const travel = clamp01(within / TRAVEL);
    const flying = index + mix(smooth(travel), clamp01(within), 0.12);
    const finale = smooth(span(p, [FLIGHT[1], 1]));
    return { index, within, hack: smooth(span(within, [0.42, 0.78])), leg: p > FLIGHT[1] ? cves.length + finale * 2 : flying, finale };
  }

  function placeCamera(p, { leg, finale }) {
    const t = leg / plan.last;
    plan.eye.getPoint(t, eye);
    plan.look.getPoint(t, look);
    eye.x += state.tiltX * 1.6;
    eye.y -= state.tiltY * 0.9;
    camera.position.copy(eye);
    camera.lookAt(look);
    const focus = smooth(span(p, [0.02, FLIGHT[0] + 0.03])) * (1 - finale);
    const [shiftX, shiftY] = view.portrait ? [0, 0.205 * focus] : [0.17 * focus, 0.02 * focus];
    camera.setViewOffset(view.width, view.height, -shiftX * view.width, shiftY * view.height, view.width, view.height);
    camera.updateMatrixWorld();
  }

  function render(p, seconds) {
    const place = locate(p);
    const { index, within, hack } = place;
    city.setTime(seconds);
    city.towers.forEach((tower, i) => tower.setHack(i < index ? 1 : i === index ? hack : 0));
    const from = index ? city.path.stops[index - 1] : 0;
    city.path.setProgress(p >= FLIGHT[1] ? 1 : mix(from, city.path.stops[index], smooth(clamp01(within / 0.45))));

    placeCamera(p, place);
    captions.forEach((el) => el.classList.toggle("is-on", p >= Number(el.dataset.from) && p < Number(el.dataset.to)));
    showReadout(index, hack);
    lockOn(city.towers[index], p > FLIGHT[0] && p < FLIGHT[1] && within > 0.3 && within < 0.97);
    renderer.render(scene, camera);
  }

  /** On slower graphics, trade sharpness for a steady frame rate. */
  function keepUp(elapsed) {
    state.slow = mix(state.slow, elapsed > SLOW_FRAME_MS ? 1 : 0, 0.04);
    if (state.slow < 0.6 || view.ratio <= MIN_PIXEL_RATIO) return;
    state.slow = 0;
    view.ratio = Math.max(MIN_PIXEL_RATIO, view.ratio * 0.82);
    renderer.setPixelRatio(view.ratio);
  }

  function frame(now) {
    const elapsed = now - state.last;
    state.last = now;
    keepUp(elapsed);
    const ease = 1 - Math.exp((-DAMPING * Math.min(50, elapsed)) / 1000);
    state.current = mix(state.current, state.target, ease);
    state.tiltX = mix(state.tiltX, state.pointerX, ease * 0.4);
    state.tiltY = mix(state.tiltY, state.pointerY, ease * 0.4);
    render(state.current, now / 1000);
    if (state.visible) requestAnimationFrame(frame);
    else state.running = false;
  }

  function wake() {
    if (state.running || !state.visible) return;
    state.running = true;
    state.last = performance.now();
    requestAnimationFrame(frame);
  }

  function readScroll() {
    const rect = root.getBoundingClientRect();
    state.target = clamp01(-rect.top / (rect.height - view.height));
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === view.width && height === view.height) return;
    Object.assign(view, { width, height, portrait: height > width * 1.1 });
    renderer.setPixelRatio(view.ratio);
    renderer.setSize(width, height, false);
    camera.fov = view.portrait ? FOV * 1.25 : FOV;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    readScroll();
    render(state.current, performance.now() / 1000);
  }

  resize();
  const frameTime = measureFrame(renderer, () => render(state.current, 0));
  if (frameTime > TOO_SLOW_MS) {
    renderer.dispose();
    throw new Error(`Graphics too slow for the 3D scene (${Math.round(frameTime)} ms per frame).`);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    state.visible = entry.isIntersecting;
    readScroll();
    wake();
  }).observe(root);
  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    state.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    state.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  state.current = state.target;
  root.classList.add("is-live");
  wake();
}
