import { landscape } from "./landscape.js";
export const palettes = {
  Midnight: ["#101737", "#295080"],
  Berry: ["#500e34", "#ba4553"],
  Pine: ["#043238", "#167765"],
  Plum: ["#321750", "#804bc8"],
};
export function when(s) {
  const d = new Date((s.date || "2026-01-01") + "T" + (s.time || "00:00"));
  return [
    s.date &&
      d.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    s.time &&
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  ]
    .filter(Boolean)
    .join("   •   ");
}
export function draw(c, s, t) {
  if (s.scene && s.scene !== "Festive")
    return landscape(c, s, t, palettes[s.color], when(s));
  const { sin, cos, PI } = Math,
    T = t * PI * 2,
    a = T * s.speed * (s.mood === "Cozy" ? 1 : 3),
    w = sin(a),
    b = cos(a * 2),
    xmas = /christmas/i.test(s.occasion),
    white = "#fff9e9",
    gold = "#ffda79",
    red = "#ed3e40",
    ink = "#291e36",
    [dark, light] = palettes[s.color];
  c.save();
  c.scale(c.canvas.width / 640, c.canvas.width / 640);
  function dot(x, y, r, f, h = r) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  }
  function path(d, f, z = 0) {
    let p = new Path2D(d);
    if (z) {
      c.lineCap = "round";
      c.lineWidth = z;
      c.strokeStyle = f;
      c.stroke(p);
    } else {
      c.fillStyle = f;
      c.fill(p);
    }
  }
  function box(x, y, l, h, r, f) {
    c.fillStyle = f;
    c.beginPath();
    c.roundRect(x, y, l, h, r);
    c.fill();
  }
  function text(v, y, n, f = white, font = '"DM Sans Variable"', width = 555) {
    c.fillStyle = f;
    c.textAlign = "center";
    c.font = "750 " + n + "px " + font;
    c.fillText(v, 320, y, width);
  }
  let g = c.createRadialGradient(320, 380, 10, 320, 340, 430);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  box(0, 0, 640, 640, 0, g);
  for (let i = 0; i < 100; i++) {
    let x = (i * 137.6 + 16 * sin(T + i)) % 640,
      y = (i * 239.3 + t * 640) % 640;
    if (s.snow && y > 175 && (x < 110 || x > 530 || (y > 185 && y < 445)))
      dot(
        x,
        y,
        (i % 3) + 1,
        xmas ? "#ffffffab" : [gold, red, white][i % 3],
        (i % 4) + 1,
      );
  }
  for (let j of [1, -1]) {
    c.save();
    if (j < 0) {
      c.translate(640, 0);
      c.scale(-1, 1);
    }
    path("M-10 36 Q145 91 278 -12", ink, 4);
    for (let i = 0; i < 8; i++) {
      let u = (i + 0.4) / 8,
        x = -10 + 310 * u - 22 * u * u,
        y = 36 + 110 * u - 158 * u * u;
      let f = [gold, "#ff706a", "#66ebcd", white][i % 4];
      box(x - 3, y, 6, 10, 2, ink);
      c.shadowColor = f;
      c.shadowBlur = 12 + 7 * sin(T * 2 + i);
      dot(x, y + 14, 6, f, 9);
      c.shadowBlur = 0;
    }
    if (xmas)
      for (let [x, y, l] of [
        [96, 360, 0.5],
        [40, 283, 1],
        [-8, 382, 0.9],
      ]) {
        c.save();
        c.translate(x, y);
        c.scale(l, l);
        for (let k = 0; k < 4; k++) {
          path("M0 0L-64 100 Q0 120 64 100Z", "#17565e");
          path(
            "M0 0L-48 75 Q-27 80 -20 69 Q0 94 23 69 Q34 80 48 75Z",
            "#d3ebf5",
          );
          c.translate(0, 42);
          c.scale(1.09, 1);
        }
        c.restore();
      }
    for (let [x, y] of [
      [141, 232],
      [96, 195],
      [170, 348],
      [44, 213],
    ]) {
      c.save();
      c.translate(x, y);
      let r = 1 + 0.25 * sin(T * 3 + x);
      c.scale(r, r);
      path("M0 -16Q2 0 12 0Q2 2 0 16Q-2 2 -12 0Q-2 0 0 -16", gold);
      c.restore();
    }
    c.restore();
  }
  text(s.message, 89, 21, gold);
  text(s.title, 164, 69, white, "Fraunces", 574);
  dot(320, 448, 180, "#080e353b", 14);
  c.save();
  c.translate(320 + w * 22, 325 + b * (s.mood === "Excited" ? 13 : 6));
  c.rotate(w * (s.mood === "Playful" ? 0.25 : 0.11));
  if (xmas) {
    for (let j of [1, -1]) {
      c.save();
      c.scale(j, 1);
      c.translate(32, 66);
      c.rotate(-0.32 - j * w * 0.6);
      box(-14, -8, 32, 51, 12, "#b82c39");
      box(-14, 22, 55, 29, 14, ink);
      box(-16, 15, 36, 11, 5, white);
      c.restore();
      c.save();
      c.scale(j, 1);
      c.translate(46, 16);
      c.rotate(-0.5 + j * w * 0.85);
      box(-10, -17, 69, 35, 16, red);
      dot(68, 0, 20, "#26b49c", 16);
      dot(64, -13, 7, "#26b49c", 10);
      box(45, -21, 17, 42, 8, white);
      c.restore();
    }
    dot(0, 30, 67, red, 60);
    box(-63, 54, 126, 18, 8, ink);
    box(-17, 51, 34, 23, 4, gold);
    box(-10, 56, 20, 13, 2, ink);
    box(-59, 74, 118, 18, 9, white);
    dot(0, -20, 71, white, 66);
    for (let i = 0; i < 7; i++)
      dot(53 * cos((i * PI) / 6), -18 + 46 * sin((i * PI) / 6), 21, white);
    dot(0, -34, 56, "#ffbc8c", 41);
    path("M-66 -60 Q-70 -130 30 -128 Q73 -127 84 -82 Q54 -98 61 -58Z", red);
    dot(84, -80 + w * 7, 19, white);
    box(-72, -78, 144, 30, 15, white);
    dot(-38, -16, 12, "#ff8878", 7);
    dot(38, -16, 12, "#ff8878", 7);
  } else {
    dot(0, 0, 102, "#ffa951");
    dot(0, -5, 98, gold);
    if (/graduation/i.test(s.occasion)) {
      box(-66, -103, 132, 46, 9, ink);
      path("M-114 -110L0 -144L114 -110L0 -76Z", ink);
      path("M0 -111L98 -106V-50", gold, 6);
      dot(98, -45, 9, gold);
    } else {
      path("M-76 -65L-28 -148L14 -78Z", "#fa6682");
      dot(-28, -144, 14, white);
      dot(-36, -111, 8, white);
    }
    dot(-55, -5, 14, "#ff9171");
    dot(55, -5, 14, "#ff9171");
  }
  for (let j of [-1, 1]) {
    c.save();
    c.scale(j, 1);
    if (s.mood === "Loving")
      path("M24 -14C-4 -33 22 -43 24 -31C30 -44 51 -31 24 -14", red);
    else if (s.mood === "Joyful" || s.mood === "Cozy" || w > 0.92)
      path("M15 -23Q24 -36 33 -23", ink, 5);
    else dot(24, -26, 5, ink, 8);
    c.restore();
  }
  dot(0, xmas ? 5 : 15, 16, ink, s.mood === "Cozy" ? 5 : 14);
  dot(0, xmas ? 11 : 21, 10, "#ff7777", 4);
  if (xmas) {
    for (let j of [-1, 1]) {
      c.save();
      c.scale(j, 1);
      path("M0 -13Q17 -26 45 -3Q15 10 0 -5", white);
      c.restore();
    }
    dot(0, -14, 13, "#fa8265", 10);
  }
  c.restore();
  path("M0 454Q120 450 202 475Q336 490 467 467Q565 451 640 468V640H0Z", white);
  text(when(s), 541, 34, dark, "Fraunces");
  text(s.place, 588, 26, light);
  c.restore();
}
