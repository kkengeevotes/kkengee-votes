// Cat Face Challenge — game logic.
// To change the cat, edit config.js instead of this file.

import * as CONFIG from "./config.js";

const { HEAD, PARTS, SCORING, SITE } = CONFIG;
// Older config.js files have no CONTROLS section, so fall back to these.
const CONTROLS = {
  blink: true, tap: true, blinkClosed: 0.5, blinkOpen: 0.3, graceMs: 600,
  ...(CONFIG.CONTROLS || {}),
};
import { drawHead as drawCartoonHead, CARTOON_PARTS } from "./cartoon.js";

// ---------------------------------------------------------------------
// Settings that rarely need changing
// ---------------------------------------------------------------------
const TASKS_VERSION = "0.10.14";
const TASKS_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}`;
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const FALL_TOP = -2.3;      // where parts start falling (units above the eyes)
const FALL_BOTTOM = 2.4;    // where they loop back to the top
const SMOOTHING = 0.55;     // 0..1, higher = follows the face faster but shakier
const FACE_LOST_MS = 600;   // how long the face can disappear before we pause

// ---------------------------------------------------------------------
// Page elements
// ---------------------------------------------------------------------
const $ = id => document.getElementById(id);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const video = $("video");
const isLayoutPreview = new URLSearchParams(location.search).has("layout");

document.querySelectorAll('a[href="/"]').forEach(a => (a.href = SITE.homeUrl));

// ---------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------
const state = {
  mode: "idle",        // idle | play | done | layout
  useCamera: false,
  step: 0,             // which part is falling
  fallY: FALL_TOP,
  placed: [],          // parts already stopped
  face: null,          // smoothed face position {x, y, u, a}
  lastFaceSeen: 0,
  score: 0,
  rating: "",
  partStartedAt: 0,    // when the current part started falling
  eyesOpen: true,      // blink detection: eyes have opened since the last blink
  blinkAmount: 0,      // 0 = eyes open, 1 = eyes shut
};
let landmarker = null;
let lastVideoTime = -1;
let lastFrame = performance.now();

// ---------------------------------------------------------------------
// Screen size
// ---------------------------------------------------------------------
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
}
window.addEventListener("resize", resize);
resize();

// ---------------------------------------------------------------------
// Pictures from config.js (falls back to the cartoon if a file is missing)
// ---------------------------------------------------------------------
function loadImage(path) {
  if (!path) return null;
  const img = new Image();
  img.onerror = () => { console.warn(`Couldn't load ${path} — using the built-in drawing instead.`); img.failed = true; };
  img.src = path;
  return img;
}
const headImage = loadImage(HEAD.image);
const partImages = Object.fromEntries(PARTS.map(p => [p.key, loadImage(p.image)]));
const imageReady = img => img && !img.failed && img.complete && img.naturalWidth > 0;

function drawImageCentered(img, size) {
  const w = size, h = size * img.naturalHeight / img.naturalWidth;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
}

function drawHead() {
  if (imageReady(headImage)) {
    ctx.save(); ctx.translate(HEAD.x, HEAD.y); drawImageCentered(headImage, HEAD.size); ctx.restore();
  } else if (!HEAD.image || headImage?.failed) {
    drawCartoonHead(ctx);
  }
}

function drawPart(part, x, y) {
  ctx.save(); ctx.translate(x, y);
  const img = partImages[part.key];
  if (imageReady(img)) drawImageCentered(img, part.size);
  else if ((!part.image || img?.failed) && CARTOON_PARTS[part.key]) CARTOON_PARTS[part.key](ctx);
  ctx.restore();
}

// ---------------------------------------------------------------------
// Camera + face tracking
// ---------------------------------------------------------------------
async function loadFaceTracker() {
  const { FaceLandmarker, FilesetResolver } = await import(TASKS_URL);
  const fileset = await FilesetResolver.forVisionTasks(`${TASKS_URL}/wasm`);
  const options = delegate => ({
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: CONTROLS.blink,   // needed to see blinks
  });
  try { return await FaceLandmarker.createFromOptions(fileset, options("GPU")); }
  catch { return await FaceLandmarker.createFromOptions(fileset, options("CPU")); }
}

async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
}

// The video fills the screen ("cover") and is mirrored like a selfie camera.
function videoRect() {
  const vw = video.videoWidth || 1, vh = video.videoHeight || 1;
  const s = Math.max(W / vw, H / vh);
  const dw = vw * s, dh = vh * s;
  return { dx: (W - dw) / 2, dy: (H - dh) / 2, dw, dh };
}
const toScreen = (p, r) => ({ x: r.dx + (1 - p.x) * r.dw, y: r.dy + p.y * r.dh });

function trackFace(now) {
  if (!landmarker || video.readyState < 2 || video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;
  const result = landmarker.detectForVideo(video, now);
  const lm = result.faceLandmarks?.[0];
  if (!lm) return;
  checkBlink(result.faceBlendshapes?.[0]?.categories, now);

  // Outer eye corners: 263 shows on screen-left, 33 on screen-right (mirrored).
  const r = videoRect();
  const L = toScreen(lm[263], r), R = toScreen(lm[33], r);
  const target = {
    x: (L.x + R.x) / 2,
    y: (L.y + R.y) / 2,
    u: Math.hypot(R.x - L.x, R.y - L.y),
    a: Math.atan2(R.y - L.y, R.x - L.x),
  };

  const f = state.face;
  if (!f) state.face = target;
  else {
    f.x += (target.x - f.x) * SMOOTHING;
    f.y += (target.y - f.y) * SMOOTHING;
    f.u += (target.u - f.u) * SMOOTHING;
    const da = Math.atan2(Math.sin(target.a - f.a), Math.cos(target.a - f.a));
    f.a += da * SMOOTHING;
  }
  state.lastFaceSeen = now;
}

// A blink = both eyes close after having been open. Natural blinks count too,
// which is part of the challenge!
function checkBlink(shapes, now) {
  if (!CONTROLS.blink || !shapes) return;
  const get = name => shapes.find(c => c.categoryName === name)?.score ?? 0;
  const amount = Math.min(get("eyeBlinkLeft"), get("eyeBlinkRight"));
  state.blinkAmount = amount;

  if (amount < CONTROLS.blinkOpen) state.eyesOpen = true;
  else if (amount > CONTROLS.blinkClosed && state.eyesOpen) {
    state.eyesOpen = false;
    if (now - state.partStartedAt > CONTROLS.graceMs) stopPart();
  }
}

// Without a camera: a still cat in the middle that sways a little.
function fakeFace(now) {
  const t = now / 1000, sway = state.mode === "layout" ? 0 : 1;
  state.face = {
    x: W / 2 + Math.sin(t * 0.9) * W * 0.03 * sway,
    y: H * 0.42,
    u: Math.min(W, H) * 0.2,
    a: Math.sin(t * 1.3) * 0.12 * sway,
  };
  state.lastFaceSeen = now;
}

// ---------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------
function drawCat() {
  const f = state.face;
  if (!f) return;
  ctx.save();
  ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.scale(f.u, f.u);
  drawHead();
  for (const p of state.placed) drawPart(p.part, p.part.x, p.y);
  if (state.mode === "play") {
    const part = PARTS[state.step];
    drawPart(part, part.x, state.fallY);
  }
  ctx.restore();
}

function drawBackground() {
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  if (state.useCamera && video.readyState >= 2) {
    const r = videoRect();
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1);
    ctx.drawImage(video, W - r.dx - r.dw, r.dy, r.dw, r.dh);
    ctx.restore();
  } else if (state.mode !== "idle") {
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.42, Math.max(W, H) * 0.7);
    g.addColorStop(0, "#2a0a12"); g.addColorStop(1, "#000");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
}

// Score and site name printed on the picture, so they show in saved photos.
function drawPhotoText() {
  const label = `${state.score}/100 · ${state.rating}`;
  ctx.font = "900 30px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.lineWidth = 5; ctx.strokeStyle = "#000c";
  ctx.strokeText(label, 14, 78);
  ctx.fillStyle = "#ffd166"; ctx.fillText(label, 14, 78);

  ctx.font = "700 13px system-ui, sans-serif"; ctx.textAlign = "right";
  ctx.fillStyle = "#ffffffb0"; ctx.fillText(SITE.watermark, W - 12, H - 12);
}

function drawFrame() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawBackground();
  if (state.mode !== "idle") drawCat();
  if (state.mode === "done") drawPhotoText();
}

// ---------------------------------------------------------------------
// Game flow
// ---------------------------------------------------------------------
const usingBlink = () => state.useCamera && CONTROLS.blink;

function updateHud() {
  const show = state.mode === "play";
  $("hud").classList.toggle("hidden", !show);
  if (show) {
    const part = PARTS[state.step];
    const verb = usingBlink() ? "Blink" : "Tap";
    $("hudText").innerHTML = `${verb} to stop: <b>${part.label}</b> (${state.step + 1}/${PARTS.length})`;
  }
}

function newGame() {
  Object.assign(state, { step: 0, fallY: FALL_TOP, placed: [], mode: "play", partStartedAt: performance.now() });
  $("resultScreen").classList.add("hidden");
  updateHud();
}

function stopPart() {
  if (state.mode !== "play" || !state.face) return;
  const part = PARTS[state.step];
  state.placed.push({ part, y: state.fallY, miss: state.fallY - part.y });
  state.step++;
  state.fallY = FALL_TOP;
  state.partStartedAt = performance.now();
  navigator.vibrate?.(25);
  if (state.step >= PARTS.length) finish();
  else updateHud();
}

function feedbackFor(miss) {
  const e = Math.abs(miss);
  if (e < SCORING.spotOn) return { text: "Spot on!", good: true };
  if (e < SCORING.close) return { text: miss < 0 ? "A bit high" : "A bit low", good: false };
  return { text: miss < 0 ? "Way too high" : "Way too low", good: false };
}

function finish() {
  state.mode = "done";
  updateHud();

  const perPart = 100 / PARTS.length;
  let total = 0;
  const rows = state.placed.map(p => {
    total += Math.max(0, perPart * (1 - Math.abs(p.miss) / SCORING.maxMiss));
    const fb = feedbackFor(p.miss);
    return `<li class="${fb.good ? "good" : ""}"><span>${p.part.label}</span><span>${fb.text}</span></li>`;
  });

  state.score = Math.round(total);
  state.rating = SCORING.ratings.find(r => state.score >= r.min)?.text ?? "";
  $("scoreNum").textContent = state.score;
  $("ratingText").textContent = state.rating;
  $("feedback").innerHTML = rows.join("");
  setTimeout(() => $("resultScreen").classList.remove("hidden"), 500);
}

function showLayoutPreview() {
  state.mode = "layout";
  state.placed = PARTS.map(part => ({ part, y: part.y, miss: 0 }));
  $("startScreen").classList.add("hidden");
  $("layoutBadge").classList.remove("hidden");
}

// ---------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------
function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (state.mode !== "idle") state.useCamera ? trackFace(now) : fakeFace(now);
  const faceVisible = state.face && now - state.lastFaceSeen < FACE_LOST_MS;

  if (state.mode === "play" && faceVisible) {
    state.fallY += PARTS[state.step].speed * dt;
    if (state.fallY > FALL_BOTTOM) state.fallY = FALL_TOP;   // missed: loop round
  }

  const showHint = state.mode !== "idle" && state.useCamera && !faceVisible;
  $("hint").textContent = "Show your face to the camera 👀";
  $("hint").classList.toggle("hidden", !showHint);

  drawFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---------------------------------------------------------------------
// Buttons and input
// ---------------------------------------------------------------------
const tapAllowed = () => CONTROLS.tap || !usingBlink();
$("stage").addEventListener("pointerdown", e => { e.preventDefault(); if (tapAllowed()) stopPart(); });
window.addEventListener("keydown", e => {
  if (e.code === "Space") { e.preventDefault(); if (tapAllowed()) stopPart(); }
});

// Start-screen instructions match the controls in config.js
$("howTo").textContent = CONTROLS.blink
  ? "Blink to stop each part in the right place (or tap the screen). Without a camera, just tap."
  : "Tap the screen (or press Space) to stop each part in the right place.";

$("btnCamera").addEventListener("click", async () => {
  const btn = $("btnCamera"), other = $("btnNoCamera"), note = $("startNote");
  btn.disabled = other.disabled = true;
  btn.textContent = "Loading…";
  try {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new Error("insecure");
    await startCamera();
    btn.textContent = "Loading face tracker…";
    landmarker = await loadFaceTracker();
    state.useCamera = true;
    $("startScreen").classList.add("hidden");
    newGame();
  } catch (err) {
    console.error(err);
    btn.disabled = other.disabled = false;
    btn.textContent = "Try camera again";
    note.textContent =
      err.name === "NotAllowedError"
        ? "Camera permission was blocked. Allow the camera for this site in your browser settings, or play without camera."
      : err.message === "insecure"
        ? "The camera only works on the live site (https). Play without camera to test here."
        : "Couldn't start the camera or face tracker. Check your connection, or play without camera.";
  }
});

$("btnNoCamera").addEventListener("click", () => {
  state.useCamera = false;
  $("startScreen").classList.add("hidden");
  newGame();
});

$("btnAgain").addEventListener("click", e => { e.stopPropagation(); newGame(); });

$("btnSave").addEventListener("click", async e => {
  e.stopPropagation();
  const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
  const file = new File([blob], SITE.photoFileName, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "My cat face", text: SITE.shareText }); return; }
    catch (err) { if (err.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = SITE.photoFileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});

// Taps on the result panel shouldn't count as game taps.
$("resultScreen").addEventListener("pointerdown", e => e.stopPropagation());

if (isLayoutPreview) showLayoutPreview();
