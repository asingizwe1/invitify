import "@fontsource-variable/dm-sans";
import "@fontsource/fraunces/latin-700.css";
import "./style.css";
import {
  createIcons,
  Mail,
  Share2,
  Download,
  CalendarDays,
  Palette,
  Mic,
  Sparkles,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
} from "lucide";
import { draw, palettes, when } from "./art";
import { GIFEncoder, quantize, applyPalette } from "gifenc";
const $ = (q) => document.querySelector(q),
  el = (id) => $("#" + id),
  canvas = $("canvas"),
  c = canvas.getContext("2d"),
  dialog = $("dialog"),
  audio = $("audio");
const icons = () =>
  createIcons({
    icons: {
      Mail,
      Share2,
      Download,
      CalendarDays,
      Palette,
      Mic,
      Sparkles,
      Maximize2,
      Pause,
      Play,
      RotateCcw,
    },
  });
let s = {
  title: "A Walk at Sunset",
  scene: "Park",
  light: "Sunset",
  subject: "Walkers",
  art: [],
  occasion: "Sunset walk",
  date: "2026-12-25",
  time: "18:00",
  place: "Kampala, Uganda",
  message: "Y O U ’ R E   I N V I T E D",
  mood: "Joyful",
  color: "Pine",
  speed: 2,
  snow: true,
};
try {
  Object.assign(s, JSON.parse(localStorage.invitify || "{}"));
} catch {}
function suggest(value) {
  const v = value.toLowerCase(),
    walk = /walk|stroll|hike|jog|run/.test(v),
    cafe = /coffee|café|cafe|brunch|tea\b/.test(v),
    date = /date|romantic|anniversary|wedding|valentine/.test(v),
    sea = /beach|sea\b|lake|coast|sail|ocean/.test(v),
    classic = /^(christmas|birthday|graduation|celebration)( party)?$/i.test(
      value,
    );
  const scene = classic
    ? "Festive"
    : /city|skyline|urban|rooftop|downtown|kampala/.test(v)
      ? "City"
      : sea
        ? "Coast"
        : /mountain|hike|camping/.test(v)
          ? "Mountains"
          : /park|picnic|garden|forest/.test(v)
            ? "Park"
            : cafe
              ? "Cafe"
              : walk
                ? "Park"
                : date || /dinner|night/.test(v)
                  ? "City"
                  : "Studio";
  return {
    scene,
    subject: classic
      ? "None"
      : cafe
        ? "Coffee"
        : walk
          ? "Walkers"
          : date
            ? "Couple"
            : sea
              ? "Boat"
              : "None",
    light: /morning|sunrise|dawn/.test(v)
      ? "Dawn"
      : /night|stargaz/.test(v)
        ? "Night"
        : /sunset|evening/.test(v)
          ? "Sunset"
          : scene === "City"
            ? "Night"
            : "Day",
    color:
      scene === "Park"
        ? "Pine"
        : scene === "Cafe" || date || /birthday/.test(v)
          ? "Berry"
          : scene === "Studio"
            ? "Plum"
            : "Midnight",
    art: [],
  };
}
try {
  if (!JSON.parse(localStorage.invitify || "{}").scene)
    Object.assign(s, suggest(s.occasion));
} catch {}
const moods = {
  Joyful: ["😄", "Y O U ’ R E   I N V I T E D"],
  Excited: ["🤩", "CAN’T WAIT TO SEE YOU!"],
  Cozy: ["☺️", "Let’s spend some time together"],
  Playful: ["😜", "Let’s make it a day to remember!"],
  Loving: ["🥰", "With love, just for you"],
};
let t = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  last = 0;
function sync() {
  for (let k in s) if (el(k)) el(k)[k === "snow" ? "checked" : "value"] = s[k];

  el("hint").hidden = s.scene !== "Studio" || s.subject !== "None";
  el("scene").lastElementChild.disabled =
    !/christmas|birthday|graduation|celebration/i.test(s.occasion);
  el("subject").lastElementChild.disabled = !s.art?.length;
  for (let b of document.querySelectorAll("[data-key]")) {
    b.classList.toggle("on", s[b.dataset.key] === b.title);
    b.setAttribute("aria-pressed", b.classList.contains("on"));
  }
  try {
    localStorage.invitify = JSON.stringify(s);
    el("save").textContent = "✓  Saved on device";
  } catch {
    el("save").textContent = "Unsaved";
  }
  draw(c, s, t);
}
for (let k in s)
  if (el(k))
    el(k).oninput = (e) => {
      s[k] =
        k === "snow"
          ? e.target.checked
          : k === "speed"
            ? Number(e.target.value)
            : e.target.value;
      if (k === "occasion") {
        let name = s.occasion.trim();
        Object.assign(s, suggest(name));
        if (Object.values(moods).some((m) => m[1] === s.message))
          s.message = moods[s.mood][1];
        s.title = (
          name +
          (s.scene === "Festive" && !/party|celebration/i.test(name)
            ? " Party"
            : "")
        ).slice(0, 38);
      }
      if (
        k === "scene" &&
        s.scene === "Festive" &&
        !/christmas|birthday|graduation|celebration/i.test(s.occasion)
      ) {
        s.scene = "Studio";
      }
      if (k === "scene" && s.scene !== "Festive" && s.subject === "None")
        s.subject =
          { Cafe: "Coffee", Park: "Walkers", City: "Couple", Coast: "Boat" }[
            s.scene
          ] || "None";
      if (k === "subject" && s.scene === "Festive" && s.subject !== "None")
        s.scene = "Studio";
      if (k === "light" && s.scene === "Festive") s.scene = "City";

      sync();
    };
for (let k of ["mood", "color"])
  for (let v of Object.keys(k === "mood" ? moods : palettes)) {
    let b = document.createElement("button");
    b.dataset.key = k;
    b.title = v;
    if (k === "mood") b.innerHTML = "<span>" + moods[v][0] + "</span>" + v;
    else {
      b.style.background = palettes[v][1];
      b.style.color = "white";
      b.textContent = v;
      b.style.padding = "10px 5px";
      b.style.flex = 1;
    }
    b.onclick = () => {
      s[k] = v;
      if (k === "mood") {
        s.message = moods[v][1];
        s.speed = v === "Excited" ? 3 : v === "Cozy" ? 1 : 2;
      }
      sync();
    };
    el(k + "s").append(b);
  }
for (let b of document.querySelectorAll("nav button"))
  b.onclick = () => {
    for (let a of document.querySelectorAll("article"))
      a.hidden = a.id !== b.dataset.tab;
    document.querySelector("nav .on")?.classList.remove("on");
    b.classList.add("on");
  };
$("nav button").click();
function icon() {
  el("play").innerHTML =
    '<i data-lucide="' + (paused ? "play" : "pause") + '"></i>';
  icons();
}
icon();
sync();
document.fonts
  .load("700 60px Fraunces")
  .then(() => document.fonts.ready)
  .then(sync);
function tick(now) {
  if (!paused) {
    t = (t + (now - last) / 8000) % 1;
    draw(c, s, t);
  }
  last = now;
  el("clock").textContent = "0:0" + Math.floor(t * 8);
  el("seek").value = t * 1000;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
el("play").onclick = () => {
  paused = !paused;
  icon();
};
el("restart").onclick = () => {
  t = 0;
  paused = false;
  icon();
};
el("seek").oninput = (e) => {
  t = e.target.value / 1000;
  draw(c, s, t);
};
el("expand").onclick = () => $("aside").classList.toggle("big");
document.onkeydown = (e) => {
  if (e.key === "Escape") $("aside").classList.remove("big");
};
function modal(title, html) {
  $("h2").textContent = title;
  el("body").innerHTML = html;
  dialog.showModal();
}
el("hint").onclick = () => el("ai").click();
el("ai").onclick = () => {
  modal(
    "Customize with Gemini",
    '<textarea rows="4" maxlength="800" placeholder="Try a date on a rooftop overlooking the city at night…"></textarea><p>Leave blank to design for your occasion. Gemini edits the design and wording. Date, time and location stay fixed.</p><button class="purple">Generate scene</button>',
  );
  $("#body button").onclick = async (e) => {
    let instruction =
      $("textarea").value.trim() ||
      "Illustrate the current occasion. Pick a matching scene and subject. Keep my selected mood, title, and event facts.";
    if (!instruction) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = "Creating…";
    try {
      let r = await fetch("/api/design", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instruction,
            draft: { ...s, art: undefined },
          }),
        }),
        data = await r.json();
      if (!r.ok) throw Error(data.error);
      if (!btn.isConnected || !dialog.open) return;
      for (let k of ["message", "title", "place", "occasion"])
        data[k] = data[k].slice(0, el(k).maxLength);
      for (let k of ["date", "time"]) {
        let input = el(k).cloneNode();
        input.value = data[k];
        if (!input.value) data[k] = s[k];
      }
      if (!data.art) data.art = [];
      let old = s;
      s = data;
      sync();
      $("#body p").textContent =
        "Review your new invitation behind this window. Close to keep changes.";
      btn.textContent = "Undo changes";
      btn.onclick = () => {
        s = old;
        sync();
        dialog.close();
      };
    } catch (err) {
      btn.textContent = "Try again";
      if (btn.isConnected) $("#body p").textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  };
};
let recording, voice;
el("record").onclick = async () => {
  if (recording?.state === "recording") {
    recording.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }),
      rec = new MediaRecorder(stream);
    recording = rec;
    rec.ondataavailable = (e) => {
      voice = e.data;
      audio.src = URL.createObjectURL(voice);
      audio.hidden = el("clear").hidden = false;
    };
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      el("record").textContent = "Record greeting";
    };
    rec.start();
    el("record").textContent = "Stop recording";
    setTimeout(() => {
      if (rec.state === "recording") rec.stop();
    }, 10000);
  } catch {
    modal(
      "Microphone unavailable",
      "Allow microphone access on HTTPS or localhost.",
    );
  }
};
el("clear").onclick = () => {
  voice = null;
  audio.pause();
  URL.revokeObjectURL(audio.src);
  audio.removeAttribute("src");
  audio.hidden = el("clear").hidden = true;
};
function save(blob, name) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function render(format, button) {
  const frame = document.createElement("canvas");
  frame.width = frame.height = format === "gif" ? 480 : 640;
  const ctx = frame.getContext("2d", { willReadFrequently: true }),
    draft = { ...s };
  draw(ctx, draft, t);
  if (format === "png") return new Promise((resolve) => frame.toBlob(resolve));
  if (format === "gif") {
    let gif = GIFEncoder();
    for (let i = 0; i < 100; i++) {
      draw(ctx, draft, i / 100);
      let data = ctx.getImageData(0, 0, 480, 480).data,
        palette = quantize(data, 192);
      gif.writeFrame(applyPalette(data, palette), 480, 480, {
        palette,
        delay: 80,
      });
      if (i % 5 === 0) {
        button.textContent = "Rendering " + i + "%";
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    gif.finish();
    return new Blob([gif.bytes()], { type: "image/gif" });
  }
  let stream = frame.captureStream(30),
    ac = new AudioContext(),
    source = ac.createBufferSource(),
    dest = ac.createMediaStreamDestination();
  if (voice) {
    source.buffer = await ac.decodeAudioData(await voice.arrayBuffer());
    source.connect(dest);
    stream.addTrack(dest.stream.getAudioTracks()[0]);
  }
  let rec = new MediaRecorder(stream, { mimeType: "video/" + format }),
    chunks = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  return new Promise((resolve) => {
    rec.onstop = () => {
      ac.close();
      stream.getTracks().forEach((t) => t.stop());
      resolve(new Blob(chunks, { type: rec.mimeType }));
    };
    rec.start();
    if (voice) source.start();
    const start = performance.now(),
      duration = Math.max(8000, (source.buffer?.duration || 0) * 1000);
    function step() {
      let elapsed = performance.now() - start;
      draw(ctx, draft, elapsed / duration);
      button.textContent =
        "Recording " + Math.floor((100 * elapsed) / duration) + "%";
      if (elapsed >= duration) rec.stop();
      else requestAnimationFrame(step);
    }
    step();
  });
}
function exportMenu(sharing) {
  modal(
    sharing ? "Share invitation" : "Download invitation",
    "<p>GIF and PNG are silent. Video includes your recorded greeting.</p>",
  );
  let video = window.MediaRecorder?.isTypeSupported("video/mp4")
    ? "mp4"
    : "webm";
  for (let format of ["gif", "png", video]) {
    const btn = document.createElement("button");
    btn.textContent = {
      gif: "Animated GIF",
      png: "Still image · PNG",
      mp4: "Video · MP4",
      webm: "Video · WebM",
    }[format];
    el("body").append(btn);
    btn.onclick = async () => {
      const name = "invitify." + format;
      for (let b of document.querySelectorAll("#body button"))
        b.disabled = true;
      try {
        const blob = await render(format, btn),
          files = [new File([blob], name, { type: blob.type })];
        if (sharing && navigator.canShare?.({ files })) {
          btn.disabled = false;
          btn.textContent = "Choose app";
          btn.onclick = () =>
            navigator
              .share({ files })
              .then(() => dialog.close())
              .catch(() => {});
          return;
        }
        save(blob, name);
        dialog.close();
        if (sharing)
          modal(
            "Attach your download",
            "Direct file sharing is unavailable here. Attach the downloaded invitation in WhatsApp.",
          );
      } catch {
        if (btn.isConnected)
          el("body").textContent =
            "Could not export this format. Try another browser or format.";
      }
    };
  }
  if (sharing) {
    let b = document.createElement("button");
    b.textContent = "Share text on WhatsApp";
    b.onclick = () =>
      window.open(
        "https://wa.me/?text=" +
          encodeURIComponent([s.message, s.title, when(s), s.place].join("\n")),
        "_blank",
        "noopener",
      );
    el("body").append(b);
  }
}
el("download").onclick = () => exportMenu(false);
el("share").onclick = () => exportMenu(true);
