// Built-in cartoon drawings, used when a part has   image: null   in config.js.
// Everything is drawn centered on 0,0 in face units (1 = eye-corner distance).

const ORANGE = "#f39c3d", DARK = "#5a2d0c", STRIPE = "#c8641c", PINK = "#ff9eb5";

// The head is drawn relative to the point between the eyes, so it ignores HEAD.x / HEAD.y.
export function drawHead(ctx) {
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.lineWidth = 0.05; ctx.strokeStyle = DARK;

  // ears
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 0.45, -0.6); ctx.lineTo(s * 1.05, -1.35); ctx.lineTo(s * 1.15, -0.2); ctx.closePath();
    ctx.fillStyle = ORANGE; ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.62, -0.55); ctx.lineTo(s * 1.0, -1.1); ctx.lineTo(s * 1.03, -0.35); ctx.closePath();
    ctx.fillStyle = PINK; ctx.fill();
  }

  // head with fluffy cheeks
  ctx.beginPath();
  ctx.moveTo(0, -0.85);
  ctx.bezierCurveTo(0.8, -0.9, 1.25, -0.4, 1.25, 0.25);
  ctx.lineTo(1.5, 0.35); ctx.lineTo(1.25, 0.5); ctx.lineTo(1.42, 0.68); ctx.lineTo(1.12, 0.78);
  ctx.bezierCurveTo(0.95, 1.3, 0.4, 1.45, 0, 1.45);
  ctx.bezierCurveTo(-0.4, 1.45, -0.95, 1.3, -1.12, 0.78);
  ctx.lineTo(-1.42, 0.68); ctx.lineTo(-1.25, 0.5); ctx.lineTo(-1.5, 0.35); ctx.lineTo(-1.25, 0.25);
  ctx.bezierCurveTo(-1.25, -0.4, -0.8, -0.9, 0, -0.85);
  ctx.closePath();
  ctx.fillStyle = ORANGE; ctx.fill(); ctx.stroke();

  // stripes
  ctx.strokeStyle = STRIPE; ctx.lineWidth = 0.08;
  for (const [x, len] of [[-0.25, 0.28], [0, 0.36], [0.25, 0.28]]) {
    ctx.beginPath(); ctx.moveTo(x, -0.8); ctx.lineTo(x * 0.8, -0.8 + len); ctx.stroke();
  }
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 1.22, 0.05); ctx.lineTo(s * 0.95, 0.12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 1.2, 0.3); ctx.lineTo(s * 0.98, 0.33); ctx.stroke();
  }

  // muzzle + whisker dots
  ctx.beginPath(); ctx.ellipse(0, 0.78, 0.5, 0.42, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe2c2"; ctx.fill();
  ctx.fillStyle = STRIPE;
  for (const s of [-1, 1]) for (const [dx, dy] of [[0.22, 0.72], [0.32, 0.8], [0.24, 0.88]]) {
    ctx.beginPath(); ctx.arc(s * dx, dy, 0.025, 0, Math.PI * 2); ctx.fill();
  }
}

function eye(ctx) {
  ctx.beginPath(); ctx.ellipse(0, 0, 0.18, 0.21, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = DARK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0.01, 0.13, 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = "#3fbf5f"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0.01, 0.035, 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = "#111"; ctx.fill();
  ctx.beginPath(); ctx.arc(0.05, -0.07, 0.035, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
}

function nose(ctx) {
  ctx.beginPath();
  ctx.moveTo(-0.19, -0.1);
  ctx.quadraticCurveTo(0, -0.17, 0.19, -0.1);
  ctx.quadraticCurveTo(0.17, -0.02, 0, 0.12);
  ctx.quadraticCurveTo(-0.17, -0.02, -0.19, -0.1);
  ctx.closePath();
  ctx.fillStyle = "#ff4f7b"; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = DARK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-0.06, -0.08, 0.05, 0.025, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffffcc"; ctx.fill();
}

// side = -1 (left) or 1 (right); drawn centered so it matches an image's center
function whiskers(ctx, side) {
  const x0 = -side * 0.57, x1 = side * 0.58;
  for (const [col, w] of [["#2b1606", 0.05], ["#fff6e8", 0.022]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (const [y0, y1] of [[-0.08, -0.25], [0, 0], [0.08, 0.25]]) {
      ctx.beginPath(); ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.48, y0 + (y1 - y0) * 0.3, x1, y1); ctx.stroke();
    }
  }
}

function mouth(ctx) {
  ctx.translate(0, -0.04);
  ctx.beginPath(); ctx.ellipse(0, 0.09, 0.07, 0.06, 0, 0, Math.PI); ctx.fillStyle = "#ff6f91"; ctx.fill();
  ctx.strokeStyle = DARK; ctx.lineWidth = 0.04; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -0.08); ctx.lineTo(0, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(-0.1, 0, 0.1, 0, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(0.1, 0, 0.1, 0, Math.PI); ctx.stroke();
}

export const CARTOON_PARTS = {
  leftEye: eye,
  rightEye: eye,
  nose,
  leftWhiskers: ctx => whiskers(ctx, -1),
  rightWhiskers: ctx => whiskers(ctx, 1),
  mouth,
};
