export function landscape(c, s, t, [dark, mid], date) {
  const { sin, cos, PI } = Math,
    a = t * 2 * PI * s.speed,
    night = s.light === "Night",
    city = s.scene === "City",
    cafe = s.scene === "Cafe",
    park = s.scene === "Park",
    sea = s.scene === "Coast",
    cream = "#fff2d9",
    ink = "#15172e",
    gold = "#ffd68c";
  c.save();
  c.scale(c.canvas.width / 640, c.canvas.height / 640);
  function oval(x, y, r, f, h = r) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  }
  function rect(x, y, w, h, f) {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  }
  function p(d, f, width = 0) {
    const line = new Path2D(d);
    if (width) {
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = width;
      c.strokeStyle = f;
      c.stroke(line);
    } else {
      c.fillStyle = f;
      c.fill(line);
    }
  }
  function line(x, y, u, v, f, w) {
    p("M" + x + " " + y + "L" + u + " " + v, f, w);
  }
  function grad(y, v, ...cols) {
    const g = c.createLinearGradient(0, y, 0, v);
    cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f));
    return g;
  }
  function text(
    str,
    y,
    size,
    font = '"DM Sans Variable"',
    color = cream,
    max = 568,
  ) {
    c.fillStyle = color;
    c.textAlign = "center";
    c.font = "700 " + size + "px " + font;
    c.fillText(str, 320, y, max);
  }
  const sky = {
    Night: [ink, mid, "#ba799a"],
    Sunset: [dark, "#c36583", "#ffbb71"],
    Dawn: [dark, "#699bad", "#ffdaa3"],
    Day: [dark, "#419baf", "#ccedd5"],
  }[s.light];
  rect(0, 0, 640, 640, grad(0, 355, ...sky));
  if (s.snow)
    for (let i = 0; i < 55; i++)
      oval(
        (i * 167 + 20 * sin(a + i) + 640) % 640,
        170 + ((i * 37) % 260) + sin(a + i) * 13,
        1.4 + cos(a + i),
        cream,
      );
  if (s.scene !== "Studio") {
    c.shadowBlur = 35;
    c.shadowColor = gold;
    oval(441, 238 + sin(a) * 4, night ? 35 : 51, night ? cream : "#ffe392");
    c.shadowBlur = 0;
    if (!night)
      for (let i = 0; i < 7; i++) {
        let x = 40 + i * 87 + sin(a) * 22,
          y = 184 + ((i * 63) % 93);
        oval(x, y, 25 + i * 4, "#fff2df4a", 3);
      }
    if (city || cafe) {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 27; i++) {
          let x = i * 26 - j * 12,
            h = 32 + ((i * 43 + j * 79) % 96) + (i === 5 ? 58 : 0),
            y = 383 - h + j * 34;
          rect(x, y, 25, 417 - y, j ? dark : mid + "aa");
          if (i % 4 === 1) {
            rect(x + 6, y - 10, 14, 11, dark);
            rect(x + 12, y - 31, 2, 23, dark);
          }
          if (j)
            for (let k = 0; k < 3; k++)
              for (let l = 0; l < 10 && y + l * 10 < 393; l++)
                if ((l * 7 + k * 3 + i) % 5 < 2)
                  rect(
                    x + 4 + k * 7,
                    y + 6 + l * 10,
                    3,
                    4,
                    sin(i + k + l + a) > 0.15 ? gold : "#ffac7370",
                  );
        }
    } else {
      p(
        "M0 307L83 232L119 263L196 202L333 333L407 284L474 309L555 240L640 287V470H0Z",
        mid + "ac",
      );
      p("M139 257L196 202L248 252L201 229L191 240L180 231Z", cream + "a0");
      p("M0 304Q130 280 313 366Q521 258 640 321V470H0Z", mid);
    }
    if (sea || city) {
      rect(0, 397, 640, 132, grad(397, 510, mid, dark));
      for (let i = 0; i < 83; i++) {
        let x = (i * 137) % 640,
          y = 401 + ((i * 31) % 91);
        rect(
          x + 8 * sin(a + i),
          y,
          6 + (i % 29),
          2,
          Math.abs(x - 428) < 50 ? "#ffce8999" : "#ffffff45",
        );
      }
    }
    if (park || s.scene === "Mountains") {
      p("M0 369Q245 325 640 388V551H0Z", mid);
      p(
        "M300 353Q500 376 339 407Q241 432 526 514L125 514Q110 442 294 404Q452 378 300 353",
        night ? "#9b7d99" : "#f4bc7b",
      );
      for (let j of [0, 1]) {
        c.save();
        if (j) {
          c.translate(640, 0);
          c.scale(-1, 1);
        }
        for (let i = 0; i < 6; i++) {
          let x = 192 - i * 35,
            y = 371 + i * 17,
            r = 24 + i * 13;
          line(x, y, x - 4, y - r * 1.75, dark, 4 + i * 2);
          for (let k = 0; k < 5; k++)
            oval(
              x + cos(k * 1.3) * r * 0.46 + sin(a + i) * 3,
              y - r * 1.65 + sin(k * 1.3) * r * 0.6,
              r * 0.65,
              i % 2 ? dark : mid,
            );
        }
        c.restore();
      }
    }
    if (cafe) {
      for (let x of [0, 170, 464, 627]) rect(x, 0, 13, 460, ink);
      rect(0, 438, 640, 94, "#713f38");
    }
  } else {
    for (let i = 0; i < 3; i++) oval(320, 340, 179 - i * 24, "#ffffff14");
    if (s.subject === "None")
      text(
        s.occasion
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((v) => v[0] || "")
          .join("")
          .toUpperCase(),
        410,
        185,
        "Fraunces",
      );
  }
  if (["Walkers", "Couple"].includes(s.subject)) {
    const walking = s.subject === "Walkers";
    if (city || sea || cafe) {
      rect(0, 468, 640, 60, ink);
      rect(0, 412, 640, 6, ink);
      for (let i = 0; i < 17; i++) rect(i * 40, 413, 4, 60, ink);
    }
    for (let j of [-1, 1]) {
      c.save();
      c.translate(320 + j * (walking ? 32 : 22), 468);
      c.scale(j * (walking ? 0.8 : 1), j === 1 ? 0.91 : 1);
      const stride = walking ? sin(a * 4) * 19 : 3,
        hop = walking ? Math.abs(stride) * 0.22 : sin(a) * 1.4;
      for (let f of [-1, 1]) {
        let x = f * (7 + stride);
        line(f * 7, -49 - hop, x, -5, ink, 11);
        line(x, -4, x + 5, -4, ink, 8);
      }
      c.translate(0, -hop);
      oval(0, -100, 14, ink, 16);
      if (j === 1) oval(9, -99, 11, ink, 18);
      rect(-6, -91, 12, 14, ink);
      const jacket = j === 1 ? "#f28b58" : "#ffd278";
      p("M-17 -74Q0 -91 17 -74L23 -33L-21 -33Z", jacket);
      line(14, -70, 23 + stride * 0.6, -41, ink, 8);
      line(-14, -72, walking ? -28 - stride * 0.4 : -22, -51, jacket, 10);
      if (walking) {
        c.fillStyle = dark;
        c.beginPath();
        c.roundRect(-13, -76, 26, 32, 8);
        c.fill();
        rect(-9, -56, 18, 7, mid);
      }
      c.restore();
    }
    if (s.mood === "Loving" || !walking) {
      c.save();
      c.translate(320, 310 + 6 * sin(a));
      p("M0 10C-40 -15 -7 -28 0 -12C7 -28 40 -15 0 10", "#ff958d");
      c.restore();
    }
  }
  if (s.subject === "Coffee") {
    oval(320, 453, 198, "#422233", 24);
    for (let j of [-1, 1]) {
      c.save();
      c.translate(320 + j * 72, 413);
      c.scale(j, 1);
      oval(0, 28, 69, cream, 10);
      p("M40 -32C102 -58 79 12 43 3", cream, 12);
      p("M-53 -46Q-50 33 0 28Q50 33 53 -46Z", j === 1 ? "#ffc672" : cream);
      oval(0, -46, 53, cream, 14);
      oval(0, -45, 44, "#73382d", 10);
      for (let k of [-1, 1])
        p(
          "M" + 15 * k + " -72q" + 25 * sin(a + k) + " -24 0 -43t0 -44",
          "#fff8eb9e",
          5,
        );
      c.restore();
    }
  }
  if (s.subject === "Boat") {
    c.save();
    c.translate(298 + 35 * sin(a), 403 + 4 * cos(a * 2));
    c.rotate(0.04 * sin(a * 2));
    p("M-94 0H110L83 26H-64Z", ink);
    p("M-75 -9L0 -147V-9Z", cream);
    p("M10 -125V-9H82Z", gold);
    c.restore();
  }
  if (s.subject === "Illustration") {
    c.save();
    c.translate(320, 341 + 7 * sin(a));
    c.rotate(0.045 * sin(a));
    c.scale(1.27, 1.27);
    c.translate(-100, -100);
    c.beginPath();
    c.rect(0, 0, 200, 200);
    c.clip();
    for (const part of s.art || []) p(part.path, part.fill);
    c.restore();
  }
  rect(0, 450, 640, 190, grad(450, 520, ink + "00", dark));
  text(s.message, 65, 22, undefined, "#fff0cf", 515);
  text(s.title, 144, 64, "Fraunces");
  text(date, 548, 32, "Fraunces");
  text(s.place, 592, 24, undefined, "#ffdfa5");
  c.restore();
}
