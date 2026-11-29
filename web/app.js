// Volna — интерфейс
import { createApi, on, DEMO, GIFTS, STICKERS, BADGES } from "./data.js";
const C = window.VOLNA_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => Number(n || 0).toLocaleString("ru-RU");
const ico = (d, s = 24) => `<svg class="i" style="width:${s}px;height:${s}px">${d}</svg>`;
const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', phone: '<path d="M5 4h4l2 5-3 2a11 11 0 005 5l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 6a2 2 0 012-2z"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>', gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S10 8 12 8c2 0 6 1 6-1.5S14 4 12 8z"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>', group: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 7M22 20a7 7 0 00-4-6.3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>', moon: '<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  micoff: '<path d="M3 3l18 18M9 9v2a3 3 0 005 2.2M15 9.3V6a3 3 0 00-5.7-1.3M19 11a7 7 0 01-1.2 3.9M5 11a7 7 0 0010.6 6M12 18v3"/>', spk: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
  reply: '<path d="M10 9V5l-7 7 7 7v-4c5 0 8 1.5 11 5-1-5-4-10-11-11z"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>', bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>', palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="16" cy="10" r="1.3"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>', glass: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8 8l3-2M7 12l7-5"/>', vol: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', camoff: '<path d="M3 3l18 18M7 8H4v11h13M9.5 5H15l2 3h3v9"/>', end: '<path d="M3 15c5-5 13-5 18 0l-2.5 2.5-3.5-1.5v-2.5c-2-.7-4-.7-6 0V16l-3.5 1.5z"/>',
};
const snd = (id) => { if (state.sound === false) return; const a = $("#" + id); if (!a) return; try { a.currentTime = 0; a.play().catch(() => {}); } catch {} };
let api, me, state = load();
function load() { try { return JSON.parse(localStorage.getItem("volna-ui")) || {}; } catch { return {}; } }
function persist() { try { localStorage.setItem("volna-ui", JSON.stringify(state)); } catch {} }

/* ---------------- ТЕМА (исправлено: каждая смена пересчитывает ВСЕ цвета) ---------------- */
function hexToHsl(h) { let r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let H = 0, S = 0, L = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; S = L > .5 ? d / (2 - mx - mn) : d / (mx + mn); H = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; } return [H, S * 100, L * 100]; }
const hsl = (h, s, l, a) => `hsl(${(h + 360) % 360} ${Math.max(0, Math.min(100, s))}% ${l}%${a != null ? ` / ${a}` : ""})`;
const darkMQ = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const accent = state.accent || "#6750A4"; const mode = state.mode || "system";
  const dark = mode === "dark" || (mode === "system" && darkMQ.matches);
  const [h, s] = hexToHsl(accent); const S = Math.max(35, s);
  const v = dark ? {
    p: hsl(h, S * .8, 78), "on-p": hsl(h, S, 18), pc: hsl(h, S * .45, 30), "on-pc": hsl(h, S, 92), s: hsl(h, 10, 7), sc: hsl(h, 9, 12), sch: hsl(h, 8, 17),
    t: "#E6E0E9", tv: "#CAC4D0", o: "#938F99", ov: "#49454F", out: hsl(h, S * .4, 27), in: hsl(h, 8, 17), gl: "rgba(32,30,38,.55)", glb: "rgba(255,255,255,.12)",
    wall1: hsl(h, 22, 10), wall2: hsl(h + 40, 30, 17), wall3: hsl(h - 40, 30, 15), err: "#F2B8B5", ok: "#6DD58C",
  } : {
    p: accent, "on-p": "#fff", pc: hsl(h, S * .9, 90), "on-pc": hsl(h, S, 15), s: hsl(h, 40, 98.6), sc: hsl(h, 30, 95), sch: hsl(h, 22, 91),
    t: "#1D1B20", tv: "#49454F", o: "#79747E", ov: "#CAC4D0", out: hsl(h, S * .85, 90), in: "#fff", gl: "rgba(255,255,255,.55)", glb: "rgba(255,255,255,.8)",
    wall1: hsl(h, 45, 86), wall2: hsl(h + 40, 65, 87), wall3: hsl(h - 50, 65, 85), err: "#B3261E", ok: "#2E9E5B",
  };
  const st = document.documentElement.style;
  for (const k in v) st.setProperty("--" + k, v[k]);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  document.body.classList.toggle("noglass", state.glass === false);
  $('meta[name="theme-color"]').content = dark ? v.sc : v.sc;
}
darkMQ.addEventListener?.("change", applyTheme);

/* ---------------- ФИГУРЫ M3 для значков ---------------- */
function shapePath(shape) {
  const P = (n, a, sharp = 1) => { let d = ""; for (let i = 0; i <= 120; i++) { const t = (i / 120) * Math.PI * 2; let r = 1 + a * Math.cos(n * t); if (sharp > 1) r = 1 + a * Math.sign(Math.cos(n * t)) * Math.pow(Math.abs(Math.cos(n * t)), sharp); const x = 12 + 10 * r / (1 + a) * Math.sin(t), y = 12 - 10 * r / (1 + a) * Math.cos(t); d += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2); } return d + "Z"; };
  switch (shape) {
    case "cookie": return P(9, .09); case "flower": return P(8, .18); case "sunny": return P(12, .07); case "clover": return P(4, .25);
    case "burst": return P(12, .22, .6); case "gem": return "M12 2l8.7 5v10L12 22l-8.7-5V7z"; case "pill": return "M7 3h10a5 5 0 015 5v8a5 5 0 01-5 5H7a5 5 0 01-5-5V8a5 5 0 015-5z";
    case "heart": return "M12 21s-8.5-5.3-8.5-11.3A4.7 4.7 0 0112 6.6a4.7 4.7 0 018.5 3.1C20.5 15.7 12 21 12 21z"; default: return P(9, .09);
  }
}
const GLYPH = { dev: '<path d="M9.5 9l-3 3 3 3M14.5 9l3 3-3 3"/>', friend: '<path d="M8.5 12.5l2.5 2.5 4.5-5"/>', verified: '<path d="M8 12.5l3 3 5-6"/>', mod: '<path d="M12 7.5l4 1.5v3c0 2.5-1.8 4-4 4.8-2.2-.8-4-2.3-4-4.8V9z"/>', early: '<path d="M12 7v5l3 2"/>', vip: '<path d="M7 9l2.5 7h5L17 9l-3 2.5L12 7l-2 4.5z"/>' };
function badgeSvg(id, size = 24) { const b = BADGES[id]; if (!b) return ""; return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${b.title}"><path d="${shapePath(b.shape)}" fill="${b.color}"/><g fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${GLYPH[id] || ""}</g></svg>`; }
const isPrem = (p) => p?.premium_until && Date.parse(p.premium_until) > Date.now();
const nameHTML = (p, opt = {}) => `${esc(p?.name || "Удалённый")}${isPrem(p) ? `<svg class="star"><use href="#star"/></svg>` : ""}${opt.badges !== false ? (p?.badges || []).slice(0, 2).map((b) => `<span style="display:inline-flex;vertical-align:-4px;margin-left:3px">${badgeSvg(b, 18)}</span>`).join("") : ""}`;
function avatar(p, size = 54, chat) {
  const color = chat?.kind === "saved" ? "var(--p)" : p?.color || chat?.color || "#79747E";
  const inner = chat?.kind === "saved" ? ico(I.bookmark, size * .45) : chat && chat.kind !== "private" ? esc((chat.title || "?")[0]) : esc((p?.name || "?")[0].toUpperCase());
  const online = p && Date.now() - Date.parse(p.last_seen || 0) < 150000;
  return `<div class="av" style="width:${size}px;height:${size}px;background:${color};font-size:${size * .38}px">${inner}${online && chat?.kind === "private" ? '<span class="on-dot"></span>' : ""}</div>`;
}
function seen(p) {
  if (!p) return ""; const d = Date.now() - Date.parse(p.last_seen || 0);
  if (d < 150000) return "в сети"; if (d < 3600e3) return `был(а) ${Math.round(d / 60000)} мин. назад`;
  if (d < 864e5) return `был(а) в ${time(p.last_seen)}`; return "был(а) недавно";
}
const time = (iso) => { const d = new Date(iso); return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); };
function dayLabel(iso) { const d = new Date(iso), t = new Date(); const y = new Date(t - 864e5); if (d.toDateString() === t.toDateString()) return "Сегодня"; if (d.toDateString() === y.toDateString()) return "Вчера"; return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }); }
function shortTime(iso) { if (!iso) return ""; const d = new Date(iso), t = new Date(); if (d.toDateString() === t.toDateString()) return time(iso); if (t - d < 6 * 864e5) return d.toLocaleDateString("ru-RU", { weekday: "short" }); return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }); }
const ck = (read) => `<svg class="chk ${read ? "read" : ""}" role="img" aria-label="${read ? "Прочитано" : "Отправлено"}"><use href="#${read ? "ck2" : "ck1"}"/></svg>`;
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 2400); }

/* ---------------- НАВИГАЦИЯ (кнопка «назад» Android работает) ---------------- */
const stack = [];
function show(id, push = true) {
  const cur = stack[stack.length - 1];
  if (cur === id) return;
  if (cur) $("#" + cur).classList.add("under");
  $("#" + id).classList.remove("hidden", "under");
  stack.push(id);
  if (push) history.pushState({ d: stack.length }, "");
}
function popScreen() {
  if (stack.length <= 1) return;
  const cur = stack.pop(); $("#" + cur).classList.add("hidden");
  $("#" + stack[stack.length - 1]).classList.remove("under");
  if (cur === "chat") { openChatId = null; closePanel(); destroyAnims("msgs"); renderChats(); }
  if (cur === "call") endCall(true);
}
const pushOverlay = () => history.pushState({ d: stack.length, o: 1 }, "");
function resetTo(id) { stack.splice(0); $$(".scr").forEach((s) => s.classList.add("hidden")); $("#" + id).classList.remove("hidden", "under"); stack.push(id); }
addEventListener("popstate", (e) => {
  const d = e.state?.d || 1;
  if (closeOverlays() && d >= stack.length) return;
  while (stack.length > Math.max(1, d)) popScreen();
});
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]");
  if (g) { e.preventDefault(); const id = g.dataset.go; const i = stack.indexOf(id); if (i >= 0) history.go(-(stack.length - 1 - i)); else show(id); }
  if (e.target.closest("[data-back]")) history.back();
  const sh = e.target.closest("[data-sheet]"); if (sh) openSheet(sh.dataset.sheet);
});

/* ---------------- LOTTIE ---------------- */
const anims = {};
function playIn(root, group, opt = {}) {
  if (!window.lottie) { setTimeout(() => playIn(root, group, opt), 300); return; }
  $$(".anim:not([data-ok])", root).forEach((el) => {
    el.dataset.ok = 1;
    const a = lottie.loadAnimation({ container: el, renderer: "svg", loop: opt.loop ?? true, autoplay: true, path: el.dataset.src });
    (anims[group] ||= []).push(a);
  });
}
function destroyAnims(group) { (anims[group] || []).forEach((a) => a.destroy()); anims[group] = []; }
const giftById = (id) => GIFTS.find((g) => g.id === id) || GIFTS[0];
const stickerById = (id) => STICKERS.find((s) => s.id === id) || STICKERS[0];

/* ---------------- ФЕЙЕРВЕРК ---------------- */
function fireworks(giftId) {
  snd("sndGift");
  const cv = $("#fx"), app = $("#app"); cv.width = app.clientWidth * devicePixelRatio; cv.height = app.clientHeight * devicePixelRatio;
  const ctx = cv.getContext("2d"); ctx.scale(devicePixelRatio, devicePixelRatio);
  const W = app.clientWidth, H = app.clientHeight, cols = ["#F6B73C", "#E46962", "#8E6BD8", "#3C8DDE", "#4DA89B", "#FFD8E4", "#fff"];
  const parts = [];
  const burst = (x, y) => { for (let i = 0; i < 70; i++) { const a = Math.random() * 6.28, sp = 2 + Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 60 + Math.random() * 40, c: cols[i % cols.length], s: 2 + Math.random() * 3, rect: Math.random() < .4 }); } };
  for (let i = 0; i < 5; i++) setTimeout(() => burst(W * (.2 + Math.random() * .6), H * (.15 + Math.random() * .4)), i * 260);
  for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, life: 200, c: cols[i % cols.length], s: 4 + Math.random() * 4, rect: true, conf: true, r: Math.random() * 6 });
  const fx = document.createElement("div"); fx.className = "giftfx"; fx.innerHTML = `<div class="anim" data-src="${giftById(giftId).file}"></div>`; app.appendChild(fx); playIn(fx, "fx", { loop: false });
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) { if (p.life <= 0) continue; p.life--; p.x += p.vx; p.y += p.vy; p.vy += p.conf ? .02 : .08; p.vx *= .99; ctx.globalAlpha = Math.min(1, p.life / 40); ctx.fillStyle = p.c; if (p.rect) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate((p.r || 0) + f * .1); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.28); ctx.fill(); } }
    if (++f < 260) requestAnimationFrame(tick); else { ctx.clearRect(0, 0, W, H); fx.remove(); destroyAnims("fx"); }
  })();
  navigator.vibrate?.([30, 60, 30]);
}

/* ---------------- ВХОД ---------------- */
let pollT;
async function startLogin() {
  try {
    const r = await api.loginStart();
    const a = $("#tgLink");
    if (r.demo) { a.removeAttribute("target"); a.href = "#"; a.onclick = (e) => { e.preventDefault(); show("code"); $("#codeHint").textContent = "Демо-режим: введите любые 6 цифр."; focusOtp(); }; }
    else { a.href = r.link; a.onclick = () => { setTimeout(() => { show("code"); focusOtp(); }, 600); clearInterval(pollT); pollT = setInterval(async () => { const s = await api.loginStatus(); if (s.ready) { $("#codeHint").innerHTML = `Бот отправил код в Telegram${s.name ? " для <b>" + esc(s.name) + "</b>" : ""}.`; clearInterval(pollT); } }, 2000); }; }
  } catch (e) { toast("Сервер недоступен: " + e.message); }
}
function buildOtp() {
  const box = $("#otp"); box.innerHTML = Array.from({ length: 6 }, (_, i) => `<input maxlength="1" inputmode="numeric" autocomplete="${i ? "off" : "one-time-code"}" aria-label="Цифра ${i + 1}">`).join("");
  const ins = $$("input", box);
  ins.forEach((inp, i) => {
    inp.addEventListener("input", () => { const v = inp.value.replace(/\D/g, ""); if (v.length > 1) { v.split("").slice(0, 6).forEach((c, j) => ins[j] && (ins[j].value = c)); } else inp.value = v; const nx = ins.find((x) => !x.value); (nx || ins[5]).focus(); if (ins.every((x) => x.value)) verify(); });
    inp.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !inp.value && i) ins[i - 1].focus(); });
  });
}
const focusOtp = () => setTimeout(() => $("#otp input")?.focus(), 350);
async function verify() {
  const code = $$("#otp input").map((x) => x.value).join(""); if (code.length < 6) return;
  $("#verify").disabled = true; $("#codeErr").textContent = "";
  try { me = await api.loginVerify(code); enterApp(true); }
  catch (e) { $("#codeErr").textContent = e.message; $("#otp").classList.add("shake"); setTimeout(() => $("#otp").classList.remove("shake"), 400); $$("#otp input").forEach((x) => (x.value = "")); focusOtp(); }
  $("#verify").disabled = false;
}

/* ---------------- ГЛАВНЫЙ ЭКРАН ---------------- */
let chats = [], folder = "all", query = "";
const FOLDERS = [["all", "Все"], ["private", "Личные"], ["group", "Группы"], ["channel", "Каналы"]];
async function enterApp(fresh) {
  resetTo("main"); history.replaceState({ d: 1 }, "");
  setBal(); renderDrawer();
  await renderChats();
  if (fresh) toast(`Добро пожаловать${me?.name ? ", " + me.name : ""}!`);
}
function setBal() { $$(".balv").forEach((e) => (e.textContent = fmt(me?.coins))); }
async function renderChats() {
  try { chats = await api.listChats(); } catch (e) { toast(e.message); }
  const cnt = (k) => chats.filter((c) => (k === "all" || c.kind === k) && c.unread && !c.muted).length;
  $("#tabs").innerHTML = FOLDERS.map(([k, t]) => `<button class="tab ${folder === k ? "on" : ""}" role="tab" aria-selected="${folder === k}" data-folder="${k}">${t}${cnt(k) ? `<span class="n">${cnt(k)}</span>` : ""}</button>`).join("");
  const list = chats.filter((c) => (folder === "all" || c.kind === folder) && (!query || title(c).toLowerCase().includes(query.toLowerCase())));
  let html = list.map((c) => {
    const l = c.last; const mine = l?.sender_id === api.uid();
    let prev = !l ? "Нет сообщений" : l.kind === "sticker" ? "Стикер" : l.kind === "gift" ? `🎁 Подарок: ${giftById(l.payload?.gift).title}` : l.kind === "call" ? "📞 Звонок" : esc(l.body);
    if (l && c.kind === "group" && !mine && l.kind !== "system") prev = `<b>${esc((cacheName(l.sender_id) || "").split(" ")[0])}:</b> ${prev}`;
    if (typingIn[c.id] > Date.now()) prev = `<span style="color:var(--p)" class="typing">печатает<i></i><i></i><i></i></span>`;
    return `<button class="row" data-chat="${c.id}">${avatar(c.peer, 54, c)}<div style="flex:1;min-width:0"><div class="rt"><span class="nm">${c.kind === "private" ? nameHTML(c.peer, { badges: false }) : esc(title(c))}${c.muted ? ico('<path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6"/>', 15) : ""}</span><span class="tm">${mine && l.kind !== "system" ? ck(c.peerRead >= l.created_at) : ""}${shortTime(l?.created_at)}</span></div><div class="rt" style="margin-top:3px"><span class="ms">${prev}</span>${c.unread ? `<span class="bd ${c.muted ? "mute" : ""}">${c.unread}</span>` : c.pinned ? ico('<path d="M14 3l7 7-3 1-4 4 1 5-2 1-4-4-5 5-1-1 5-5-4-4 1-2 5 1 4-4z"/>', 16) : ""}</div></div></button>`;
  }).join("");
  if (query.replace("@", "").length >= 2) {
    const users = await api.searchUsers(query);
    if (users.length) html += `<div class="lbl" style="margin:16px 16px 6px">Пользователи</div>` + users.map((u) => `<button class="row" data-user="${u.id}">${avatar(u, 48)}<div style="flex:1;min-width:0"><div class="nm">${nameHTML(u)}</div><div class="ms">@${esc(u.username || "")}</div></div></button>`).join("");
  }
  $("#chatList").innerHTML = html || `<div class="empty">${ico(I.msg, 48)}<div>${query ? "Ничего не найдено" : "Пока нет чатов.<br>Нажмите карандаш, чтобы найти друга по @юзернейму."}</div></div>`;
}
const nameCache = {};
function cacheName(id) { if (nameCache[id]) return nameCache[id]; api.profile(id).then((p) => p && (nameCache[id] = p.name)); return ""; }
const title = (c) => c.kind === "private" ? c.peer?.name || "Пользователь" : c.title || "Чат";
$("#tabs").addEventListener("click", (e) => { const t = e.target.closest("[data-folder]"); if (t) { folder = t.dataset.folder; renderChats(); } });
$("#chatList").addEventListener("click", async (e) => {
  const r = e.target.closest("[data-chat]"); if (r) return openChat(r.dataset.chat);
  const u = e.target.closest("[data-user]"); if (u) openChat(await api.openPrivate(u.dataset.user));
});
$("#searchBtn").onclick = () => { const b = $("#searchBar"); b.hidden = !b.hidden; if (!b.hidden) $("#searchIn").focus(); else { query = ""; $("#searchIn").value = ""; renderChats(); } };
let qT; $("#searchIn").oninput = (e) => { clearTimeout(qT); qT = setTimeout(() => { query = e.target.value.trim(); renderChats(); }, 250); };
$("#newChat").onclick = () => openSheet("new");

/* ---------------- МЕНЮ ---------------- */
function renderDrawer() {
  $("#drawer").innerHTML = `<div class="dhead">${avatar(me, 72)}<div><div class="h1" style="font-size:20px;font-weight:600">${nameHTML(me)}</div><div class="muted" style="font-size:14px">@${esc(me?.username || "без имени")}</div></div></div>
  <button class="ditem" data-act="me">${ico(I.user)}Мой профиль</button>
  <button class="ditem" data-act="wallet"><svg class="coin" style="width:24px;height:24px"><use href="#coin"/></svg>Кошелёк<span class="x"><span class="balv">${fmt(me?.coins)}</span></span></button>
  <button class="ditem" data-act="premium"><svg style="width:24px;height:24px"><use href="#star"/></svg>Volna Premium<span class="x">${isPrem(me) ? "до " + new Date(me.premium_until).toLocaleDateString("ru-RU") : "выкл"}</span></button>
  <button class="ditem" data-act="group">${ico(I.group)}Создать группу</button>
  <button class="ditem" data-act="saved">${ico(I.bookmark)}Избранное</button>
  <button class="ditem" data-act="gifts">${ico(I.gift)}Мои подарки</button>
  <div style="height:1px;background:var(--ov);margin:8px 24px"></div>
  <button class="ditem" data-act="settings">${ico(I.gear)}Настройки</button>
  <button class="ditem" data-act="night">${ico(I.moon)}Ночной режим<span class="x"><span class="sw" role="switch" aria-checked="${isDark()}"></span></span></button>
  <div class="muted" style="font-size:12px;padding:16px 24px">Volna ${DEMO ? "· демо" : ""} 0.2.0</div>`;
}
const isDark = () => (state.mode || "system") === "dark" || ((state.mode || "system") === "system" && darkMQ.matches);
function openDrawer() { $("#drawer").classList.add("on"); $("#scrim").classList.add("on"); pushOverlay(); }
$("#openDrawer").onclick = () => { renderDrawer(); openDrawer(); };
$("#drawer").addEventListener("click", async (e) => {
  const a = e.target.closest("[data-act]")?.dataset.act; if (!a) return;
  if (a === "night") { state.mode = isDark() ? "light" : "dark"; persist(); applyTheme(); renderDrawer(); return; }
  history.back();
  setTimeout(async () => {
    if (a === "me") openProfile(api.uid()); else if (a === "settings") openSettings(); else if (a === "premium") openPremium();
    else if (a === "wallet") openSheet("wallet"); else if (a === "group") openSheet("group"); else if (a === "gifts") openSheet("mygifts");
    else if (a === "saved") openChat(await api.openPrivate(api.uid()));
  }, 120);
});
$("#scrim").onclick = () => history.back();
function closeOverlays() {
  let c = false;
  if ($("#drawer").classList.contains("on")) { $("#drawer").classList.remove("on"); c = true; }
  if ($("#sheet").classList.contains("on")) { $("#sheet").classList.remove("on"); destroyAnims("sheet"); c = true; }
  if ($(".ctx")) { $(".ctx").remove(); c = true; }
  if (c) $("#scrim").classList.remove("on");
  return c;
}

/* ---------------- ЧАТ ---------------- */
let openChatId = null, curChat = null, msgs = [], replyTo = null, typingIn = {};
async function openChat(id) {
  openChatId = id; replyTo = null; $("#replyBar").hidden = true;
  curChat = chats.find((c) => c.id === id) || (await api.listChats()).find((c) => c.id === id);
  if (!curChat) return;
  renderChatHead(); api.joinChat(id);
  $("#msgs").innerHTML = ""; show("chat");
  msgs = await api.messages(id);
  renderMsgs(true);
  $("#chatCall").hidden = curChat.kind !== "private";
  $("#giftBtn").hidden = curChat.kind === "channel" || curChat.kind === "saved";
}
function renderChatHead() {
  const c = curChat;
  const sub = typingIn[c.id] > Date.now() ? `<span class="typing">печатает<i></i><i></i><i></i></span>` : c.kind === "private" ? seen(c.peer) : c.kind === "saved" ? "" : c.kind === "channel" ? `${c.members} подписчиков` : `${c.members} участника`;
  $("#chatWho").innerHTML = `${avatar(c.peer, 40, c)}<div style="min-width:0;flex:1"><div class="nm" style="font-size:16px">${c.kind === "private" ? nameHTML(c.peer, { badges: false }) : esc(title(c))}</div><div style="font-size:12px;color:var(--p);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sub}</div></div>`;
}
$("#chatWho").onclick = () => curChat?.peer && openProfile(curChat.peer.id);
$("#chatBack").onclick = () => history.back();
function msgHTML(m, prev, next) {
  const mine = m.sender_id === api.uid();
  if (m.kind === "system") return `<div class="glass sys">${esc(m.body)}</div>`;
  const d = mine ? "out" : "in";
  const last = !next || next.sender_id !== m.sender_id || next.kind === "system" || (Date.parse(next.created_at) - Date.parse(m.created_at) > 300000);
  const gap = !prev || prev.sender_id !== m.sender_id ? " gap" : "";
  const read = mine && curChat.peerRead >= m.created_at;
  const meta = `<span class="meta">${m.edited_at ? "изм. " : ""}${time(m.created_at)}${mine ? ck(read) : ""}</span>`;
  const author = curChat.kind === "group" && !mine && gap ? `<div style="font-size:13px;font-weight:600;color:${pcolor(m.sender_id)}">${esc(cacheName(m.sender_id))}</div>` : "";
  const rep = m.reply_to ? (() => { const r = msgs.find((x) => x.id === m.reply_to); return r ? `<div class="reply"><b>${esc(r.sender_id === api.uid() ? "Вы" : cacheName(r.sender_id))}</b>${esc(preview(r))}</div>` : ""; })() : "";
  if (m.kind === "sticker") return `<div class="b ${d} sticker${gap}" data-id="${m.id}"><div class="anim" style="width:100%;height:100%" data-src="${stickerById(m.payload?.sticker).file}"></div>${meta}</div>`;
  if (m.kind === "gift") { const g = giftById(m.payload?.gift); return `<div class="b ${d} gift${gap} ${last ? "last" : ""}" data-id="${m.id}" data-gift="${g.id}">${author}<div class="anim" data-src="${g.file}"></div><div class="gt">${g.title}</div><div class="gs">${m.body ? esc(m.body) + " · " : ""}${fmt(m.payload?.price || g.price)} монет</div>${meta}</div>`; }
  if (m.kind === "call") { const dur = m.payload?.dur || 0; return `<div class="b ${d}${gap} ${last ? "last" : ""}" data-id="${m.id}"><div class="callmsg"><span class="ci">${ico(m.payload?.video ? I.video : I.phone, 20)}</span><div><div style="font-weight:600">${mine ? "Исходящий" : "Входящий"} звонок</div><div class="muted" style="font-size:13px">${dur ? Math.floor(dur / 60) + " мин " + (dur % 60) + " сек" : "Отменён"}</div></div></div>${meta}</div>`; }
  const body = esc(m.body).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)@([a-zA-Z0-9_]{4,32})/g, '$1<a href="#" data-mention="$2">@$2</a>');
  const big = /^\p{Extended_Pictographic}{1,3}$/u.test((m.body || "").replace(/\s|️|‍/g, ""));
  return `<div class="b ${d}${gap} ${last ? "last" : ""}" data-id="${m.id}" ${big ? 'style="font-size:44px;line-height:1.1;background:none;box-shadow:none"' : ""}>${author}${rep}${body}${meta}${m.payload?.react ? `<div class="react"><span>${m.payload.react}</span></div>` : ""}</div>`;
}
const pcolor = (id) => ["#E46962", "#3C8DDE", "#2E9E5B", "#B3541E", "#8E6BD8", "#B4306B"][[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];
const preview = (m) => m.kind === "sticker" ? "Стикер" : m.kind === "gift" ? "Подарок" : m.kind === "call" ? "Звонок" : m.body || "";
function renderMsgs(scroll) {
  destroyAnims("msgs");
  let html = "", lastDay = "";
  msgs.forEach((m, i) => { const dl = dayLabel(m.created_at); if (dl !== lastDay) { html += `<div class="glass sys">${dl}</div>`; lastDay = dl; } html += msgHTML(m, msgs[i - 1], msgs[i + 1]); });
  $("#msgs").innerHTML = html || `<div class="glass sys" style="margin-top:auto">Напишите первое сообщение 👋</div>`;
  playIn($("#msgs"), "msgs");
  if (scroll) requestAnimationFrame(() => ($("#msgs").scrollTop = 1e9));
}
function appendMsg(m) {
  const box = $("#msgs"); const near = box.scrollHeight - box.scrollTop - box.clientHeight < 200;
  msgs.push(m); renderMsgs(false);
  if (near || m.sender_id === api.uid()) requestAnimationFrame(() => box.scrollTo({ top: 1e9, behavior: "smooth" }));
}
// Отправка
const ta = $("#msgIn");
ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; if (openChatId && Date.now() - (ta._t || 0) > 2500) { ta._t = Date.now(); api.typing(openChatId); } });
ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches) { e.preventDefault(); $("#sendForm").requestSubmit(); } });
$("#sendForm").addEventListener("submit", async (e) => {
  e.preventDefault(); const v = ta.value.trim(); if (!v || !openChatId) return;
  ta.value = ""; ta.style.height = "auto";
  const rt = replyTo?.id; replyTo = null; $("#replyBar").hidden = true;
  snd("sndSend");
  try { await api.send(openChatId, { kind: "text", body: v, reply_to: rt }); } catch (er) { toast("Не отправлено: " + er.message); ta.value = v; }
});
async function sendSticker(id) { snd("sndSend"); closePanel(); try { await api.send(openChatId, { kind: "sticker", payload: { sticker: id } }); } catch (e) { toast(e.message); } }
// Входящие
on("message", (m) => {
  if (m._read) { if (curChat && m.chat_id === curChat.id) { api.listChats().then((l) => { const c = l.find((x) => x.id === curChat.id); if (c) { curChat.peerRead = c.peerRead; renderMsgs(false); } }); } return; }
  const mine = m.sender_id === api.uid();
  if (m.chat_id === openChatId) {
    if (!msgs.some((x) => x.id === m.id)) appendMsg(m);
    api.markRead(m.chat_id);
    if (!mine) { typingIn[m.chat_id] = 0; renderChatHead(); snd("sndRecv"); }
  } else if (!mine) { snd("sndRecv"); if (stack[stack.length - 1] === "main") renderChats(); }
  if (m.kind === "gift") { fireworks(m.payload?.gift); api.me().then((p) => { me = p; setBal(); }); }
  if (stack[stack.length - 1] === "main") renderChats();
});
on("typing", ({ chatId, from }) => {
  if (from === api.uid()) return;
  typingIn[chatId] = Date.now() + 4000;
  if (chatId === openChatId) renderChatHead(); else if (stack[stack.length - 1] === "main") renderChats();
  setTimeout(() => { if (typingIn[chatId] <= Date.now()) { if (chatId === openChatId) renderChatHead(); else if (stack[stack.length - 1] === "main") renderChats(); } }, 4100);
});
on("profile", (p) => { if (p.id === api.uid()) { me = p; setBal(); } });
// Контекстное меню сообщения
let pressT;
$("#msgs").addEventListener("contextmenu", (e) => { const b = e.target.closest(".b[data-id]"); if (b) { e.preventDefault(); ctxMenu(b, e.clientX, e.clientY); } });
$("#msgs").addEventListener("pointerdown", (e) => { const b = e.target.closest(".b[data-id]"); if (!b || e.pointerType === "mouse") return; pressT = setTimeout(() => { navigator.vibrate?.(15); ctxMenu(b, e.clientX, e.clientY); }, 450); });
["pointerup", "pointermove", "pointercancel"].forEach((ev) => $("#msgs").addEventListener(ev, () => clearTimeout(pressT)));
$("#msgs").addEventListener("dblclick", (e) => { const b = e.target.closest(".b[data-id]"); if (b) react(+b.dataset.id || b.dataset.id, "❤️"); });
$("#msgs").addEventListener("click", (e) => {
  const g = e.target.closest("[data-gift]"); if (g) fireworks(g.dataset.gift);
  const mn = e.target.closest("[data-mention]"); if (mn) { e.preventDefault(); api.searchUsers(mn.dataset.mention).then((u) => u[0] ? openProfile(u[0].id) : toast("Пользователь не найден")); }
});
function ctxMenu(b, x, y) {
  closeOverlays(); const id = isNaN(+b.dataset.id) ? b.dataset.id : +b.dataset.id; const m = msgs.find((q) => q.id === id); if (!m) return;
  const mine = m.sender_id === api.uid();
  const el = document.createElement("div"); el.className = "ctx";
  el.innerHTML = `<div class="rx">${["❤️", "👍", "😂", "🔥", "😮", "😢"].map((r) => `<button data-r="${r}">${r}</button>`).join("")}</div>
  <button data-a="reply">${ico(I.reply, 20)}Ответить</button>${m.kind === "text" ? `<button data-a="copy">${ico(I.copy, 20)}Копировать</button>` : ""}${mine ? `<button data-a="del" style="color:var(--err)">${ico(I.trash, 20)}Удалить</button>` : ""}`;
  $("#app").appendChild(el);
  const r = $("#app").getBoundingClientRect(); const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(x - r.left, r.width - w - 8)) + "px"; el.style.top = Math.max(8, Math.min(y - r.top, r.height - h - 8)) + "px";
  $("#scrim").classList.add("on"); $("#scrim").style.background = "transparent"; pushOverlay();
  el.onclick = async (e) => {
    const rr = e.target.closest("[data-r]")?.dataset.r, a = e.target.closest("[data-a]")?.dataset.a; if (!rr && !a) return;
    history.back(); $("#scrim").style.background = "";
    if (rr) react(id, rr);
    if (a === "reply") { replyTo = m; $("#replyPrev").innerHTML = `<b>${esc(mine ? "Вы" : cacheName(m.sender_id))}</b>${esc(preview(m))}`; $("#replyBar").hidden = false; ta.focus(); }
    if (a === "copy") { try { await navigator.clipboard.writeText(m.body); toast("Скопировано"); } catch { toast("Не удалось скопировать"); } }
    if (a === "del") { await api.remove(id); msgs = msgs.filter((q) => q.id !== id); renderMsgs(false); }
  };
}
function react(id, r) { const m = msgs.find((q) => q.id === id); if (!m) return; m.payload = { ...(m.payload || {}), react: m.payload?.react === r ? null : r }; renderMsgs(false); navigator.vibrate?.(10); }
$("#replyX").onclick = () => { replyTo = null; $("#replyBar").hidden = true; };

/* ---------------- ПАНЕЛЬ ЭМОДЗИ / СТИКЕРОВ / ПОДАРКОВ ---------------- */
const EMOJI = "😀😃😄😁😆😅😂🤣🥲😊😇🙂🙃😉😌😍🥰😘😗😙😚😋😛😝😜🤪🤨🧐🤓😎🥸🤩🥳😏😒😞😔😟😕🙁😣😖😫😩🥺😢😭😤😠😡🤬🤯😳🥵🥶😱😨😰😥😓🤗🤔🤭🤫🤥😶😐😑😬🙄😯😦😧😮😲🥱😴🤤😪😵🤐🥴🤢🤮🤧😷🤒🤕🤑🤠😈👿👻💀👽🤖🎃😺😸😹😻😼😽🙀😿😾👋🤚🖐✋🖖👌🤌🤏✌🤞🤟🤘🤙👈👉👆👇☝👍👎✊👊🤛🤜👏🙌👐🤲🤝🙏💪🧠👀💋❤🧡💛💚💙💜🖤🤍🤎💔❣💕💞💓💗💖💘💝🔥✨⭐🌟💫⚡🌈☀🌙☁❄🌊🎉🎊🎁🎂🍰🍕🍔🍟🌭🍿☕🍵🍺🍷🥂🍾⚽🏀🎮🎧🎵🎶📱💻⌨📷🎬📚✏📌📎🔒🔑💡💰💎🏆🥇🚀✈🚗🏠🌍🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦄🐝🦋🐢🐍🐙🦀🐬🐳🌹🌸🌻🌵🍀🍁✅❌❓❗💯🆗🆒🆕";
let ptab = "emo";
function renderPanel() {
  const g = $("#pgrid"); destroyAnims("panel");
  $$("[data-ptab]").forEach((b) => b.classList.toggle("on", b.dataset.ptab === ptab));
  if (ptab === "emo") { g.className = "pgrid emo"; g.innerHTML = [...new Intl.Segmenter().segment(EMOJI)].map((s) => `<button type="button" data-emo="${s.segment}">${s.segment}</button>`).join(""); }
  else if (ptab === "stk") { g.className = "pgrid stk"; g.innerHTML = STICKERS.map((s) => `<button type="button" data-stk="${s.id}" aria-label="Стикер"><div class="anim" style="width:100%;height:100%" data-src="${s.file}"></div></button>`).join(""); playIn(g, "panel"); }
  else { g.className = "pgrid stk"; g.innerHTML = GIFTS.map((x) => `<button type="button" data-pgift="${x.id}" style="display:flex;flex-direction:column;align-items:center;aspect-ratio:auto;padding:6px"><div class="anim" style="width:80px;height:80px" data-src="${x.file}"></div><span class="price"><svg class="coin"><use href="#coin"/></svg>${x.price}</span></button>`).join(""); playIn(g, "panel"); }
}
function closePanel() { $("#panel").classList.remove("on"); destroyAnims("panel"); }
$("#emoBtn").onclick = () => { const p = $("#panel"); if (p.classList.toggle("on")) renderPanel(); else destroyAnims("panel"); };
$$("[data-ptab]").forEach((b) => (b.onclick = () => { ptab = b.dataset.ptab; renderPanel(); }));
$("#pgrid").addEventListener("click", (e) => {
  const em = e.target.closest("[data-emo]"); if (em) { const s = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, s) + em.dataset.emo + ta.value.slice(ta.selectionEnd ?? s); ta.focus(); ta.selectionStart = ta.selectionEnd = s + em.dataset.emo.length; return; }
  const st = e.target.closest("[data-stk]"); if (st) return sendSticker(st.dataset.stk);
  const gf = e.target.closest("[data-pgift]"); if (gf) { closePanel(); openSheet("gift", gf.dataset.pgift); }
});
$("#giftBtn").onclick = () => openSheet("gift");
ta.addEventListener("focus", () => closePanel());

/* ---------------- ШТОРКИ ---------------- */
let selGift = null;
async function openSheet(kind, arg) {
  const sh = $("#sheet"); destroyAnims("sheet");
  let html = '<div class="grab"></div>';
  const head = (t) => `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><div class="h1" style="font-size:22px;font-weight:600">${t}</div><button class="ib" aria-label="Закрыть" data-close>${ico(I.close)}</button></div>`;
  const bal = `<div class="bal"><span style="display:flex;align-items:center;gap:8px;font-weight:600"><svg class="coin" style="width:22px;height:22px"><use href="#coin"/></svg><span class="balv">${fmt(me?.coins)}</span> монет</span><button class="price" data-buycoins>Купить монеты</button></div>`;
  if (kind === "gift") {
    selGift = arg || null;
    html += head("Отправить подарок") + bal + `<div class="ggrid">${GIFTS.map((g) => `<button class="gcard" aria-pressed="${selGift === g.id}" data-g="${g.id}"><div class="anim" data-src="${g.file}"></div><div style="font-weight:600">${g.title}</div><span class="price"><svg class="coin"><use href="#coin"/></svg>${fmt(g.price)}</span></button>`).join("")}</div>
    <label class="field" style="min-height:48px;margin-bottom:12px"><input id="giftNote" maxlength="120" placeholder="Подпись к подарку" aria-label="Подпись"></label><button class="btn" id="buyGift"></button>`;
  } else if (kind === "wallet") {
    html += head("Кошелёк") + bal + `<div class="muted" style="line-height:1.55;margin:14px 2px">Монеты нужны для подарков и продления Volna Premium. Купить их можно у <b>@${esc(C.coinsSeller || "nuxoku")}</b> в Telegram или в официальном канале Volna: напишите свой @юзернейм и сколько монет нужно.</div>
    <div class="grp" style="margin:0 0 12px">${[[300, "Premium на месяц"], [1000, "Набор подарков"], [5000, "Щедрый"]].map(([n, t]) => `<div class="it"><svg class="coin" style="width:28px;height:28px"><use href="#coin"/></svg><div class="grow"><b>${fmt(n)} монет</b><div class="sub">${t}</div></div></div>`).join("")}</div>
    <a class="btn tgbtn" style="text-decoration:none" href="https://t.me/${esc(C.coinsSeller || "nuxoku")}" target="_blank" rel="noopener"><svg style="width:22px;height:22px"><use href="#tg"/></svg>Купить у @${esc(C.coinsSeller || "nuxoku")}</a>
    ${api.demo ? `<button class="btn txt" data-democoins style="margin-top:6px">Демо: +500 монет</button>` : ""}`;
  } else if (kind === "new") {
    html += head("Новый чат") + `<label class="field" style="min-height:48px;border-radius:24px"><span class="muted">@</span><input id="findUser" placeholder="юзернейм или имя" autocapitalize="off" aria-label="Поиск пользователя"></label><div id="findRes" style="margin:8px -16px 0;min-height:200px"></div>
    <button class="btn ton" data-newgroup style="margin-top:8px">${ico(I.group, 20)}Создать группу</button>`;
  } else if (kind === "group") {
    html += head("Новая группа") + `<label class="field" style="min-height:48px"><input id="gTitle" maxlength="64" placeholder="Название группы" aria-label="Название"></label><div class="lbl">Участники</div><label class="field" style="min-height:44px;border-radius:22px"><span class="muted">@</span><input id="gFind" placeholder="добавить по юзернейму" autocapitalize="off" aria-label="Добавить участника"></label><div id="gRes" style="margin:6px -16px"></div><div id="gSel" class="badges" style="justify-content:flex-start;margin:6px 0 12px"></div><button class="btn" id="gCreate">Создать</button>`;
  } else if (kind === "mygifts") {
    const gs = await api.giftsOf(api.uid());
    html += head("Мои подарки") + (gs.length ? `<div class="ggrid">${gs.map((g) => `<div class="gcard"><div class="anim" data-src="${giftById(g.gift_id).file}"></div><div style="font-weight:600">${giftById(g.gift_id).title}</div><div class="muted" style="font-size:13px">${esc(g.note || "")}</div></div>`).join("")}</div>` : `<div class="empty">${ico(I.gift, 48)}Подарков пока нет</div>`);
  }
  sh.innerHTML = html; sh.classList.add("on"); $("#scrim").classList.add("on"); pushOverlay();
  playIn(sh, "sheet");
  $("[data-close]", sh)?.addEventListener("click", () => history.back());
  $("[data-buycoins]", sh)?.addEventListener("click", () => { history.back(); setTimeout(() => openSheet("wallet"), 150); });
  $("[data-democoins]", sh)?.addEventListener("click", async () => { api._coins(500); me = await api.me(); setBal(); toast("+500 монет (демо)"); });
  if (kind === "gift") {
    const upd = () => { const g = GIFTS.find((x) => x.id === selGift); const b = $("#buyGift"); if (!g) { b.textContent = "Выберите подарок"; b.disabled = true; return; } b.disabled = false; b.innerHTML = me.coins >= g.price ? `Отправить за ${fmt(g.price)} <svg class="coin" style="width:20px;height:20px"><use href="#coin"/></svg>` : `Не хватает ${fmt(g.price - me.coins)} монет`; };
    $$(".gcard", sh).forEach((c) => (c.onclick = () => { selGift = c.dataset.g; $$(".gcard", sh).forEach((x) => x.setAttribute("aria-pressed", x === c)); upd(); }));
    upd();
    $("#buyGift").onclick = async () => {
      const g = GIFTS.find((x) => x.id === selGift); if (me.coins < g.price) { history.back(); setTimeout(() => openSheet("wallet"), 150); return; }
      $("#buyGift").disabled = true;
      try { me = await api.sendGift(openChatId, selGift, $("#giftNote").value.trim()); setBal(); history.back(); toast(`${g.title} отправлен · −${fmt(g.price)} монет`); }
      catch (e) { toast(e.message); $("#buyGift").disabled = false; }
    };
  }
  if (kind === "new") {
    const inp = $("#findUser"); setTimeout(() => inp.focus(), 300); let t;
    inp.oninput = () => { clearTimeout(t); t = setTimeout(async () => { const us = await api.searchUsers(inp.value); $("#findRes").innerHTML = us.map((u) => `<button class="row" data-pick="${u.id}">${avatar(u, 46)}<div style="flex:1;min-width:0"><div class="nm">${nameHTML(u)}</div><div class="ms">@${esc(u.username || "")} · ${seen(u)}</div></div></button>`).join("") || (inp.value.length > 1 ? `<div class="empty">Никого не нашли</div>` : ""); }, 250); };
    $("#findRes").onclick = async (e) => { const p = e.target.closest("[data-pick]"); if (!p) return; history.back(); openChat(await api.openPrivate(p.dataset.pick)); };
    $("[data-newgroup]", sh).onclick = () => { history.back(); setTimeout(() => openSheet("group"), 150); };
  }
  if (kind === "group") {
    const sel = new Map(); let t; const f = $("#gFind");
    const draw = () => ($("#gSel").innerHTML = [...sel.values()].map((u) => `<span class="badge" data-un="${u.id}">${avatar(u, 24)}${esc(u.name)} ✕</span>`).join(""));
    f.oninput = () => { clearTimeout(t); t = setTimeout(async () => { const us = await api.searchUsers(f.value); $("#gRes").innerHTML = us.slice(0, 5).map((u) => `<button class="row" data-add="${u.id}">${avatar(u, 40)}<div class="nm">${nameHTML(u)}</div></button>`).join(""); $("#gRes")._u = us; }, 250); };
    $("#gRes").onclick = (e) => { const a = e.target.closest("[data-add]"); if (!a) return; sel.set(a.dataset.add, $("#gRes")._u.find((u) => u.id === a.dataset.add)); f.value = ""; $("#gRes").innerHTML = ""; draw(); };
    $("#gSel").onclick = (e) => { const u = e.target.closest("[data-un]"); if (u) { sel.delete(u.dataset.un); draw(); } };
    $("#gCreate").onclick = async () => { const tt = $("#gTitle").value.trim(); if (!tt) return toast("Введите название"); const id = await api.createGroup(tt, [...sel.keys()]); history.back(); await renderChats(); openChat(id); };
  }
}

/* ---------------- ПРОФИЛЬ ---------------- */
async function openProfile(id) {
  const p = await api.profile(id, true); if (!p) return;
  const self = id === api.uid();
  $("#profile .title").textContent = self ? "Мой профиль" : "";
  $("#profEdit").hidden = !self;
  const gifts = await api.giftsOf(id);
  destroyAnims("prof");
  $("#profBody").innerHTML = `<div class="phead">${avatar(p, 112)}<div class="h1" style="font-size:26px;font-weight:600;margin-top:6px">${nameHTML(p, { badges: false })}</div><div class="muted" style="font-size:14px">${self ? (isPrem(p) ? "Premium до " + new Date(p.premium_until).toLocaleDateString("ru-RU") : "") : seen(p)}</div>
    ${(p.badges || []).length ? `<div class="badges">${p.badges.map((b) => BADGES[b] ? `<span class="badge">${badgeSvg(b)}${BADGES[b].title}</span>` : "").join("")}</div>` : ""}</div>
    ${self ? "" : `<div class="actions"><button class="act" data-pa="msg">${ico(I.msg)}Чат</button><button class="act" data-pa="call">${ico(I.phone)}Звонок</button><button class="act" data-pa="video">${ico(I.video)}Видео</button><button class="act" data-pa="gift">${ico(I.gift)}Подарок</button></div>`}
    <div class="grp">${p.username ? `<div class="it"><span class="ico" style="background:#3C8DDE">${ico(I.at, 20)}</span><div class="grow">@${esc(p.username)}<div class="sub">Имя пользователя</div></div></div>` : ""}${p.bio ? `<div class="it"><span class="ico" style="background:#4DA89B">${ico(I.info, 20)}</span><div class="grow" style="white-space:pre-wrap">${esc(p.bio)}<div class="sub">О себе</div></div></div>` : ""}${!p.username && !p.bio ? `<div class="it muted">${self ? "Добавьте имя пользователя и пару слов о себе" : "Нет информации"}</div>` : ""}</div>
    <div class="lbl" style="margin:20px 20px 6px">Подарки · ${gifts.length}</div>
    ${gifts.length ? `<div class="ggrid" style="grid-template-columns:repeat(3,1fr);margin:0 16px">${gifts.map((g) => `<div class="gcard" style="padding:4px"><div class="anim" style="width:80px;height:80px" data-src="${giftById(g.gift_id).file}"></div><div style="font-size:12px;font-weight:600">${giftById(g.gift_id).title}</div></div>`).join("")}</div>` : `<div class="muted" style="padding:0 20px">Пока нет подарков</div>`}`;
  playIn($("#profBody"), "prof");
  $("#profBody").onclick = async (e) => {
    const a = e.target.closest("[data-pa]")?.dataset.pa; if (!a) return;
    const cid = await api.openPrivate(id);
    if (a === "msg") { if (stack.includes("chat") && openChatId === cid) history.back(); else openChat(cid); }
    if (a === "gift") { await openChatQuiet(cid); openSheet("gift"); }
    if (a === "call" || a === "video") startCall(p, a === "video");
  };
  show("profile");
}
async function openChatQuiet(cid) { openChatId = cid; curChat = (await api.listChats()).find((c) => c.id === cid); }
$("#profEdit").onclick = () => openEdit();
function openEdit() { $("#eName").value = me.name || ""; $("#eUser").value = me.username || ""; $("#eBio").value = me.bio || ""; show("edit"); }
$("#saveProf").onclick = async () => {
  try { me = await api.updateProfile({ name: $("#eName").value.trim() || "Пользователь", username: $("#eUser").value.trim() || null, bio: $("#eBio").value.trim() }); toast("Сохранено"); renderDrawer(); history.back(); setTimeout(() => { if (stack[stack.length - 1] === "profile") openProfile(api.uid()); if (stack[stack.length - 1] === "settings") { stack.pop(); $("#settings").classList.add("hidden"); openSettings(); } }, 350); }
  catch (e) { toast(e.message); }
};

/* ---------------- НАСТРОЙКИ ---------------- */
const ACCENTS = ["#6750A4", "#3C6E9E", "#00796B", "#2E7D32", "#B3541E", "#B4306B", "#C2185B", "#455A64"];
function openSettings() {
  const sw = (k, def = true) => `<span class="sw" role="switch" aria-checked="${state[k] ?? def}" data-sw="${k}"></span>`;
  $("#setBody").innerHTML = `<button class="row" style="padding:12px 20px" data-s="me">${avatar(me, 64)}<div style="flex:1;min-width:0"><div class="nm" style="font-size:18px">${nameHTML(me)}</div><div class="ms">@${esc(me.username || "задайте имя пользователя")}</div></div></button>
  <div class="grp"><button class="it" data-s="edit"><span class="ico" style="background:#3C8DDE">${ico(I.user, 20)}</span><div class="grow">Мой профиль<div class="sub">Имя, @юзернейм, о себе</div></div></button>
  <button class="it" data-s="wallet"><span class="ico" style="background:#F6B73C"><svg class="coin" style="width:22px;height:22px"><use href="#coin"/></svg></span><div class="grow">Кошелёк<div class="sub"><span class="balv">${fmt(me.coins)}</span> монет</div></div></button>
  <button class="it" data-s="premium"><span class="ico" style="background:linear-gradient(135deg,#8E6BD8,#E46962)"><svg style="width:22px;height:22px"><use href="#star"/></svg></span><div class="grow">Volna Premium<div class="sub">${isPrem(me) ? "Активен до " + new Date(me.premium_until).toLocaleDateString("ru-RU") : "Не активен"}</div></div></button></div>
  <div class="lbl" style="margin:20px 24px 6px">Оформление</div>
  <div class="grp"><div class="it" style="flex-direction:column;align-items:stretch;gap:10px"><div>Тема</div><div class="seg" id="modeSeg">${[["light", "Светлая"], ["dark", "Тёмная"], ["system", "Как в системе"]].map(([k, t]) => `<button class="${(state.mode || "system") === k ? "on" : ""}" data-mode="${k}">${t}</button>`).join("")}</div></div>
  <div class="it" style="flex-direction:column;align-items:stretch;gap:10px"><div>Цвет акцента</div><div class="swatches">${ACCENTS.map((c) => `<button aria-label="Цвет ${c}" class="${(state.accent || "#6750A4") === c ? "on" : ""}" style="background:${c}" data-acc="${c}"></button>`).join("")}</div></div>
  <div class="it"><span class="ico" style="background:#7D5260">${ico(I.glass, 20)}</span><div class="grow">Liquid Glass<div class="sub">Стеклянные панели в чате</div></div>${sw("glass")}</div></div>
  <div class="lbl" style="margin:20px 24px 6px">Уведомления</div>
  <div class="grp"><div class="it"><span class="ico" style="background:#2E9E5B">${ico(I.vol, 20)}</span><div class="grow">Звуки<div class="sub">Отправка, входящие, подарки</div></div>${sw("sound")}</div>
  <div class="it"><span class="ico" style="background:#E39B3B">${ico(I.bell, 20)}</span><div class="grow">Уведомления браузера</div><button class="price" id="notifBtn">${typeof Notification !== "undefined" && Notification.permission === "granted" ? "Включены" : "Включить"}</button></div></div>
  <div class="lbl" style="margin:20px 24px 6px">Конфиденциальность</div>
  <div class="grp"><div class="it"><span class="ico" style="background:#8E6BD8">${ico(I.lock, 20)}</span><div class="grow">Вход через Telegram<div class="sub">Пароль не нужен, коды приходят от бота</div></div></div></div>
  <div class="grp"><button class="it" data-s="logout" style="color:var(--err)"><span class="ico" style="background:var(--err)">${ico(I.logout, 20)}</span>Выйти</button></div>
  <div class="muted" style="text-align:center;font-size:12px;margin:20px">Volna 0.2.0 ${DEMO ? "· демо-режим" : ""}<br>Монеты: @${esc(C.coinsSeller || "nuxoku")}</div>`;
  show("settings");
}
$("#setBody").addEventListener("click", async (e) => {
  const m = e.target.closest("[data-mode]"); if (m) { state.mode = m.dataset.mode; persist(); applyTheme(); $$("#modeSeg button").forEach((b) => b.classList.toggle("on", b === m)); return; }
  const a = e.target.closest("[data-acc]"); if (a) { state.accent = a.dataset.acc; persist(); applyTheme(); $$("[data-acc]").forEach((b) => b.classList.toggle("on", b === a)); return; }
  const s = e.target.closest("[data-sw]"); if (s) { const k = s.dataset.sw; state[k] = !(state[k] ?? true); s.setAttribute("aria-checked", state[k]); persist(); applyTheme(); return; }
  if (e.target.closest("#notifBtn")) { try { const r = await Notification.requestPermission(); e.target.textContent = r === "granted" ? "Включены" : "Запрещены"; } catch { toast("Не поддерживается"); } return; }
  const k = e.target.closest("[data-s]")?.dataset.s;
  if (k === "me") openProfile(api.uid()); if (k === "edit") openEdit(); if (k === "wallet") openSheet("wallet"); if (k === "premium") openPremium();
  if (k === "logout") api.logout();
});

/* ---------------- PREMIUM ---------------- */
function openPremium() {
  const price = C.premiumPrice || 300, act = isPrem(me);
  const left = act ? Math.ceil((Date.parse(me.premium_until) - Date.now()) / 864e5) : 0;
  $("#premBody").innerHTML = `<div class="prem"><svg style="width:64px;height:64px"><use href="#star"/></svg><div class="h1" style="font-size:26px">Volna Premium</div><div style="opacity:.92;line-height:1.5">${act ? `Активен ещё ${left} дн. — до ${new Date(me.premium_until).toLocaleDateString("ru-RU")}` : "Первая неделя бесплатно для новых пользователей. Дальше — за монеты."}</div></div>
  <div class="grp">${[[I.star2 || I.sparkle, "#8E6BD8", "Звезда у имени", "Видна в чатах и профиле"], [I.gift, "#E46962", "Скидка на подарки", "Скоро"], [I.palette, "#3C8DDE", "Эксклюзивные темы", "Скоро"], [I.sparkle, "#2E9E5B", "Анимированные эмодзи-статусы", "Скоро"]].map(([ic, c, t, s]) => `<div class="it"><span class="ico" style="background:${c}">${ico(ic, 20)}</span><div class="grow">${t}<div class="sub">${s}</div></div></div>`).join("")}</div>
  <div style="padding:20px 16px 0;display:flex;flex-direction:column;gap:8px"><button class="btn" id="buyPrem">${act ? "Продлить" : "Подключить"} на 30 дней за ${price} <svg class="coin" style="width:20px;height:20px"><use href="#coin"/></svg></button><div class="muted" style="text-align:center;font-size:13px">Баланс: <span class="balv">${fmt(me.coins)}</span> монет · купить у @${esc(C.coinsSeller || "nuxoku")}</div></div>`;
  $("#buyPrem").onclick = async () => { try { me = await api.buyPremium(); setBal(); toast("Premium продлён ⭐"); fireworks("funko"); openPremiumRefresh(); } catch (e) { toast(e.message); if (e.message.includes("монет")) openSheet("wallet"); } };
  if (stack[stack.length - 1] !== "premium") show("premium");
}
const openPremiumRefresh = () => openPremium();

/* ---------------- ЗВОНКИ (WebRTC) ---------------- */
let call = null;
const ICE = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }] };
function callUI(peer, stateText, incoming) {
  $("#callAv").innerHTML = avatar(peer, 120); $("#callName").innerHTML = nameHTML(peer, { badges: false }); $("#callState").textContent = stateText;
  $("#callBtns").innerHTML = incoming
    ? `<button class="cbtn red" aria-label="Отклонить" data-c="decline">${ico(I.end, 28)}</button><button class="cbtn green" aria-label="Ответить" data-c="answer">${ico(I.phone, 28)}</button>`
    : `<button class="cbtn" aria-label="Микрофон" data-c="mute">${ico(I.mic, 26)}</button><button class="cbtn" aria-label="Камера" data-c="cam">${ico(I.cam, 26)}</button><button class="cbtn" aria-label="Динамик" data-c="spk">${ico(I.spk, 26)}</button><button class="cbtn red" aria-label="Завершить" data-c="end">${ico(I.end, 28)}</button>`;
  if (stack[stack.length - 1] !== "call") show("call");
}
async function getMedia(video) { return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: video ? { facingMode: "user" } : false }); }
function newPC(peerId) {
  const pc = new RTCPeerConnection(ICE);
  pc.onicecandidate = (e) => e.candidate && api.signal(peerId, { t: "ice", id: call.id, c: e.candidate.toJSON() });
  pc.ontrack = (e) => { const s = e.streams[0]; $("#remoteAudio").srcObject = s; if (s.getVideoTracks().length) { $("#remoteVideo").srcObject = s; $("#remoteVideo").hidden = false; $("#callWave").hidden = true; } };
  pc.onconnectionstatechange = () => { if (pc.connectionState === "connected") connected(); if (["failed", "disconnected"].includes(pc.connectionState)) { toast("Связь потеряна"); endCall(); } };
  return pc;
}
function connected() {
  $("#sndRing").pause(); call.start = Date.now();
  clearInterval(call.tmr); call.tmr = setInterval(() => { const s = Math.floor((Date.now() - call.start) / 1000); $("#callState").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 1000);
  callUI(call.peer, "0:00", false);
}
async function startCall(peer, video) {
  if (call) return;
  call = { id: Math.random().toString(36).slice(2), peer, video, out: true };
  callUI(peer, "Вызов…", false); $("#sndRing").play().catch(() => {});
  if (api.demo) { call.tmr = setTimeout(() => connected(), 2500); return; }
  try {
    call.stream = await getMedia(video); if (video) { $("#localVideo").srcObject = call.stream; $("#localVideo").hidden = false; }
    call.pc = newPC(peer.id); call.stream.getTracks().forEach((t) => call.pc.addTrack(t, call.stream));
    const offer = await call.pc.createOffer(); await call.pc.setLocalDescription(offer);
    api.signal(peer.id, { t: "offer", id: call.id, sdp: offer, video });
    call.noAns = setTimeout(() => { if (!call?.start) { toast("Нет ответа"); endCall(); } }, 45000);
  } catch (e) { toast("Нет доступа к микрофону/камере"); endCall(); }
}
on("signal", async (s) => {
  if (s.t === "offer") {
    if (call) return api.signal(s.from, { t: "busy", id: s.id });
    const peer = await api.profile(s.from);
    call = { id: s.id, peer, video: s.video, offer: s.sdp, pending: [] };
    callUI(peer, s.video ? "Входящий видеозвонок" : "Входящий звонок", true); $("#sndRing").play().catch(() => {});
    if (document.hidden && Notification?.permission === "granted") new Notification("Volna", { body: `${peer.name} звонит вам`, icon: "assets/icon-192.png" });
  } else if (!call || s.id !== call.id) return;
  else if (s.t === "answer") { await call.pc.setRemoteDescription(s.sdp); }
  else if (s.t === "ice") { if (call.pc?.remoteDescription) call.pc.addIceCandidate(s.c).catch(() => {}); else (call.pending ||= []).push(s.c); }
  else if (s.t === "end" || s.t === "decline" || s.t === "busy") { toast(s.t === "busy" ? "Абонент занят" : s.t === "decline" ? "Звонок отклонён" : "Звонок завершён"); endCall(true); }
});
$("#callBtns").addEventListener("click", async (e) => {
  const c = e.target.closest("[data-c]"); if (!c || !call) return; const k = c.dataset.c;
  if (k === "answer") {
    $("#sndRing").pause();
    try {
      call.stream = await getMedia(call.video); if (call.video) { $("#localVideo").srcObject = call.stream; $("#localVideo").hidden = false; }
      call.pc = newPC(call.peer.id); call.stream.getTracks().forEach((t) => call.pc.addTrack(t, call.stream));
      await call.pc.setRemoteDescription(call.offer); (call.pending || []).forEach((x) => call.pc.addIceCandidate(x).catch(() => {}));
      const ans = await call.pc.createAnswer(); await call.pc.setLocalDescription(ans);
      api.signal(call.peer.id, { t: "answer", id: call.id, sdp: ans }); callUI(call.peer, "Соединение…", false);
    } catch { toast("Нет доступа к микрофону"); endCall(); }
  }
  if (k === "decline") { api.signal(call.peer.id, { t: "decline", id: call.id }); endCall(true); }
  if (k === "end") endCall();
  if (k === "mute") { const t = call.stream?.getAudioTracks()[0]; if (t) t.enabled = !t.enabled; c.classList.toggle("on"); c.innerHTML = ico(c.classList.contains("on") ? I.micoff : I.mic, 26); }
  if (k === "cam") { const t = call.stream?.getVideoTracks()[0]; if (t) { t.enabled = !t.enabled; c.classList.toggle("on", !t.enabled); } else toast("Камера доступна в видеозвонке"); }
  if (k === "spk") c.classList.toggle("on");
});
async function endCall(remote) {
  if (!call) return;
  const c = call; call = null;
  clearInterval(c.tmr); clearTimeout(c.tmr); clearTimeout(c.noAns); $("#sndRing").pause();
  if (!remote && c.peer && !api.demo) api.signal(c.peer.id, { t: "end", id: c.id });
  c.pc?.close(); c.stream?.getTracks().forEach((t) => t.stop());
  $("#remoteVideo").hidden = true; $("#localVideo").hidden = true; $("#callWave").hidden = false;
  if (c.out) { const dur = c.start ? Math.round((Date.now() - c.start) / 1000) : 0; const cid = await api.openPrivate(c.peer.id); api.send(cid, { kind: "call", payload: { dur, video: c.video } }).catch(() => {}); }
  if (stack[stack.length - 1] === "call") history.back();
}
$("#chatCall").onclick = () => curChat?.peer && startCall(curChat.peer, false);

/* ---------------- СТАРТ ---------------- */
async function boot() {
  applyTheme(); buildOtp();
  if (DEMO) $("#demoTag").hidden = false;
  api = await createApi();
  $("#welcome [data-go=login]").addEventListener("click", startLogin);
  $("#toCode").onclick = () => { show("code"); focusOtp(); };
  $("#verify").onclick = verify;
  stack.push("welcome"); history.replaceState({ d: 1 }, "");
  try { me = await api.init(); } catch (e) { console.error(e); }
  if (me) enterApp(false);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
boot();
