// Volna — слой данных: Supabase (настоящий сервер) или Demo (локально в браузере).
const C = window.VOLNA_CONFIG || {};
export const DEMO = !C.supabaseUrl || !C.supabaseAnonKey;

export const GIFTS = [
  { id: "bear", title: "Мишка", price: 150, file: "assets/gifts/bear.json" },
  { id: "dog", title: "Пёсик", price: 250, file: "assets/gifts/dog.json" },
  { id: "pepe", title: "Лягушонок", price: 400, file: "assets/gifts/pepe.json" },
  { id: "funko", title: "Фигурка", price: 600, file: "assets/gifts/funko.json" },
];
export const STICKERS = [1, 2, 3, 4, 5, 6].map((n) => ({ id: "donut" + n, file: `assets/stickers/donut${n}.json`, pack: "Donut" }));
export const BADGES = {
  dev: { title: "Разработчик", shape: "cookie", color: "#6750A4" },
  friend: { title: "Друг", shape: "heart", color: "#E46962" },
  verified: { title: "Подтверждён", shape: "sunny", color: "#3C8DDE" },
  mod: { title: "Модератор", shape: "clover", color: "#2E7D5B" },
  early: { title: "Ранний доступ", shape: "gem", color: "#B3541E" },
  vip: { title: "VIP", shape: "burst", color: "#B4306B" },
};

const listeners = { message: [], signal: [], typing: [], profile: [] };
const emit = (k, v) => listeners[k].forEach((f) => f(v));
export const on = (k, f) => listeners[k].push(f);

/* ============================ SUPABASE ============================ */
async function supa() {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/+esm");
  const sb = createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });

  // Штатный вызов Edge Functions (корректно работает с ключами sb_publishable_...)
  const fn = async (name, body) => {
    const { data, error } = await sb.functions.invoke(name, { body });
    if (error) {
      let msg = error.message || "Ошибка сервера";
      try {
        const ctx = await error.context?.json?.();
        if (ctx?.error) msg = ctx.error;
      } catch {}
      throw new Error(msg);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  };

  let uid = null, nonce = null, myChannel = null, chatChannels = {};
  const profCache = {};

  async function afterLogin() {
    uid = (await sb.auth.getUser()).data.user?.id;
    if (!uid) return null;
    sb.channel("db-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (p) => emit("message", p.new))
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles" }, (p) => { profCache[p.new.id] = p.new; emit("profile", p.new); })
      .subscribe();
    myChannel = sb.channel("user:" + uid, { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "signal" }, ({ payload }) => emit("signal", payload))
      .subscribe();
    const ping = () => sb.from("profiles").update({ last_seen: new Date().toISOString() }).eq("id", uid);
    ping(); setInterval(ping, 60000);
    return api.me();
  }

  const api = {
    demo: false,
    async init() { const { data } = await sb.auth.getSession(); return data.session ? afterLogin() : null; },
    async loginStart() { const r = await fn("auth", { action: "start" }); nonce = r.nonce; return r; },
    async loginStatus() { return nonce ? fn("auth", { action: "status", nonce }) : { ready: false }; },
    async loginVerify(code) {
      const r = await fn("auth", { action: "verify", nonce, code });
      const { error } = await sb.auth.signInWithPassword({ email: r.email, password: r.password });
      if (error) throw error;
      return afterLogin();
    },
    async logout() { await sb.auth.signOut(); location.reload(); },
    uid: () => uid,
    async me() { return api.profile(uid, true); },
    async profile(id, fresh) {
      if (!fresh && profCache[id]) return profCache[id];
      const { data } = await sb.from("profiles").select("*").eq("id", id).single();
      return (profCache[id] = data);
    },
    async updateProfile(f) {
      const { error } = await sb.from("profiles").update(f).eq("id", uid);
      if (error) throw new Error(error.message.includes("unique") ? "Это имя пользователя занято" : error.message.includes("check") ? "Неверное имя пользователя" : error.message);
      return api.me();
    },
    async searchUsers(q) {
      q = q.replace(/^@/, "").trim(); if (q.length < 2) return [];
      const { data } = await sb.from("profiles").select("*").or(`username.ilike.${q}%,name.ilike.%${q}%`).limit(20);
      (data || []).forEach((p) => (profCache[p.id] = p));
      return data || [];
    },
    async listChats() {
      const { data: mem, error } = await sb.from("chat_members").select("chat_id,last_read,muted,pinned,chats(id,kind,title)").eq("user_id", uid);
      if (error) throw error;
      const ids = mem.map((m) => m.chat_id);
      if (!ids.length) return [];
      const { data: all } = await sb.from("chat_members").select("chat_id,user_id,last_read,profiles(*)").in("chat_id", ids);
      const { data: msgs } = await sb.from("messages").select("*").in("chat_id", ids).order("id", { ascending: false }).limit(500);
      return mem.map((m) => {
        const others = (all || []).filter((x) => x.chat_id === m.chat_id && x.user_id !== uid);
        others.forEach((o) => (profCache[o.user_id] = o.profiles));
        const cm = (msgs || []).filter((x) => x.chat_id === m.chat_id);
        return {
          id: m.chat_id, kind: m.chats.kind, title: m.chats.title, muted: m.muted, pinned: m.pinned,
          peer: m.chats.kind === "private" ? others[0]?.profiles : null,
          members: others.length + 1,
          peerRead: others.reduce((a, o) => (o.last_read > a ? o.last_read : a), ""),
          last: cm[0] || null,
          unread: cm.filter((x) => x.sender_id !== uid && x.created_at > m.last_read).length,
        };
      }).sort((a, b) => (b.pinned - a.pinned) || ((b.last?.id || 0) - (a.last?.id || 0)));
    },
    async messages(chatId) {
      const { data } = await sb.from("messages").select("*").eq("chat_id", chatId).order("id", { ascending: false }).limit(100);
      sb.from("chat_members").update({ last_read: new Date().toISOString() }).eq("chat_id", chatId).eq("user_id", uid).then(() => {});
      return (data || []).reverse();
    },
    markRead(chatId) { sb.from("chat_members").update({ last_read: new Date().toISOString() }).eq("chat_id", chatId).eq("user_id", uid).then(() => {}); },
    async send(chatId, m) {
      const { data, error } = await sb.from("messages").insert({ chat_id: chatId, sender_id: uid, kind: m.kind || "text", body: m.body ?? null, payload: m.payload || {}, reply_to: m.reply_to || null }).select().single();
      if (error) throw error; return data;
    },
    async remove(id) { await sb.from("messages").delete().eq("id", id); },
    async sendGift(chatId, gift, note) {
      const { error } = await sb.rpc("send_gift", { chat: chatId, gift, note });
      if (error) throw new Error(error.message.includes("coins") ? "Недостаточно монет" : error.message);
      return api.me();
    },
    async buyPremium() {
      const { error } = await sb.rpc("buy_premium");
      if (error) throw new Error(error.message.includes("coins") ? "Недостаточно монет" : error.message);
      return api.me();
    },
    async giftsOf(id) { const { data } = await sb.from("gifts").select("*").eq("to_id", id).order("id", { ascending: false }).limit(60); return data || []; },
    async openPrivate(other) { const { data, error } = await sb.rpc("open_private", { other }); if (error) throw error; return data; },
    async createGroup(title, members) { const { data, error } = await sb.rpc("create_group", { t: title, members }); if (error) throw error; return data; },
    signal(to, payload) {
      const ch = sb.channel("user:" + to);
      ch.subscribe((s) => { if (s === "SUBSCRIBED") { ch.send({ type: "broadcast", event: "signal", payload: { ...payload, from: uid } }); setTimeout(() => sb.removeChannel(ch), 4000); } });
    },
    joinChat(chatId) {
      if (chatChannels[chatId]) return;
      chatChannels[chatId] = sb.channel("chat:" + chatId, { config: { broadcast: { self: false } } })
        .on("broadcast", { event: "typing" }, ({ payload }) => emit("typing", { chatId, ...payload }))
        .subscribe();
    },
    typing(chatId) { chatChannels[chatId]?.send({ type: "broadcast", event: "typing", payload: { from: uid } }); },
  };
  return api;
}

/* ============================== DEMO ============================== */
function demo() {
  const KEY = "volna-demo-v1";
  const now = () => new Date().toISOString();
  const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
  const seed = () => ({
    me: "me",
    nonceCode: null,
    profiles: {
      me: { id: "me", name: "Вы", username: "you", bio: "Пробую Volna", color: "#6750A4", coins: 1250, premium_until: new Date(Date.now() + 7 * 864e5).toISOString(), badges: ["dev", "early"], last_seen: now() },
      masha: { id: "masha", name: "Маша", username: "masha", bio: "Дизайнер интерфейсов", color: "#E46962", coins: 0, premium_until: new Date(Date.now() + 9e9).toISOString(), badges: ["friend", "verified"], last_seen: now() },
      igor: { id: "igor", name: "Игорь", username: "igor_dev", bio: "Бэкенд и кофе", color: "#E39B3B", coins: 0, premium_until: new Date(Date.now() + 9e9).toISOString(), badges: ["mod"], last_seen: ago(25) },
      alina: { id: "alina", name: "Алина", username: "alina", bio: "", color: "#8E6BD8", coins: 0, badges: [], last_seen: ago(300) },
      oleg: { id: "oleg", name: "Олег", username: "oleg", color: "#3C8DDE", badges: [], last_seen: ago(5) },
      nuxoku: { id: "nuxoku", name: "nuxoku", username: "nuxoku", bio: "Создатель Volna. Монеты — пишите мне.", color: "#B4306B", badges: ["dev", "verified", "vip"], premium_until: new Date(Date.now() + 9e10).toISOString(), last_seen: now() },
    },
    chats: [
      { id: "saved", kind: "saved", title: "Избранное", members: ["me"], pinned: true },
      { id: "c-masha", kind: "private", members: ["me", "masha"] },
      { id: "c-team", kind: "group", title: "Дизайн-команда", members: ["me", "masha", "igor", "oleg"] },
      { id: "c-igor", kind: "private", members: ["me", "igor"] },
      { id: "c-news", kind: "channel", title: "Новости Volna", members: ["me", "nuxoku"], muted: true },
      { id: "c-alina", kind: "private", members: ["me", "alina"] },
    ],
    read: { "c-masha": ago(30), "c-team": ago(60), "c-igor": now(), "c-news": ago(999), "c-alina": now(), saved: now() },
    peerRead: { "c-masha": ago(20), "c-igor": now(), "c-alina": ago(1000) },
    seq: 100,
    messages: [
      { id: 1, chat_id: "saved", sender_id: "me", kind: "text", body: "Заметки и файлы для себя ✨", created_at: ago(2000) },
      { id: 2, chat_id: "c-masha", sender_id: "masha", kind: "text", body: "Привет! Зацени новый дизайн Volna", created_at: ago(40) },
      { id: 3, chat_id: "c-masha", sender_id: "masha", kind: "text", body: "Стекло на iOS, Material You на Android", created_at: ago(39) },
      { id: 4, chat_id: "c-masha", sender_id: "me", kind: "text", body: "Выглядит потрясающе! Ставим в релиз", created_at: ago(30) },
      { id: 5, chat_id: "c-masha", sender_id: "masha", kind: "sticker", payload: { sticker: "donut2" }, created_at: ago(25) },
      { id: 6, chat_id: "c-masha", sender_id: "masha", kind: "gift", body: "За иконку", payload: { gift: "bear", price: 150 }, created_at: ago(22) },
      { id: 7, chat_id: "c-team", sender_id: "igor", kind: "text", body: "Сервер на Supabase поднят 🚀", created_at: ago(90) },
      { id: 8, chat_id: "c-team", sender_id: "oleg", kind: "text", body: "Новые формы значков готовы", created_at: ago(70) },
      { id: 9, chat_id: "c-igor", sender_id: "igor", kind: "text", body: "Созвонимся вечером?", created_at: ago(200) },
      { id: 10, chat_id: "c-igor", sender_id: "me", kind: "text", body: "Ок, давай в 8", created_at: ago(190) },
      { id: 11, chat_id: "c-news", sender_id: "nuxoku", kind: "text", body: "Volna 0.1 — подарки за монеты, стикеры, звонки и значки профилей. Монеты можно купить у @nuxoku.", created_at: ago(500) },
      { id: 12, chat_id: "c-alina", sender_id: "me", kind: "call", payload: { dur: 312, video: false }, created_at: ago(2900) },
    ],
    gifts: [{ id: 1, gift_id: "bear", from_id: "masha", to_id: "me", note: "За иконку", created_at: ago(22) }],
  });
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
  const P = (id) => db.profiles[id];
  const REPLIES = ["Ха, круто 😄", "Согласна!", "Сейчас гляну", "Давай вечером обсудим", "Огонь 🔥", "👍", "А можно подробнее?", "Скинь макет, пожалуйста"];

  function push(m) { m.id = ++db.seq; m.created_at = now(); db.messages.push(m); save(); emit("message", m); return m; }
  function autoReply(chat, mine) {
    const peers = chat.members.filter((x) => x !== "me");
    if (!peers.length || chat.kind === "channel") return;
    const who = peers[Math.floor(Math.random() * peers.length)];
    setTimeout(() => { db.peerRead[chat.id] = now(); save(); emit("message", { chat_id: chat.id, _read: true }); }, 900);
    setTimeout(() => emit("typing", { chatId: chat.id, from: who }), 1400);
    setTimeout(() => {
      if (mine.kind === "gift") push({ chat_id: chat.id, sender_id: who, kind: "text", body: "Ого, спасибо за подарок! 😍" });
      else if (Math.random() < 0.25) push({ chat_id: chat.id, sender_id: who, kind: "sticker", payload: { sticker: STICKERS[Math.floor(Math.random() * 6)].id } });
      else push({ chat_id: chat.id, sender_id: who, kind: "text", body: REPLIES[Math.floor(Math.random() * REPLIES.length)] });
    }, 3000);
  }
  const api = {
    demo: true,
    async init() { return db.loggedIn ? api.me() : null; },
    async loginStart() { return { link: "#", demo: true }; },
    async loginStatus() { return { ready: true, name: "Демо" }; },
    async loginVerify(code) { if (!/^\d{6}$/.test(code)) throw new Error("Введите 6 цифр"); db.loggedIn = true; save(); return api.me(); },
    async logout() { localStorage.removeItem(KEY); location.reload(); },
    uid: () => "me",
    async me() { return P("me"); },
    async profile(id) { return P(id); },
    async updateProfile(f) {
      if (f.username && !/^[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(f.username)) throw new Error("Неверное имя пользователя");
      if (f.username && Object.values(db.profiles).some((p) => p.id !== "me" && p.username?.toLowerCase() === f.username.toLowerCase())) throw new Error("Это имя пользователя занято");
      Object.assign(P("me"), f); save(); return P("me");
    },
    async searchUsers(q) { q = q.replace(/^@/, "").toLowerCase(); return Object.values(db.profiles).filter((p) => p.id !== "me" && (p.username?.toLowerCase().startsWith(q) || p.name.toLowerCase().includes(q))); },
    async listChats() {
      return db.chats.map((c) => {
        const ms = db.messages.filter((m) => m.chat_id === c.id);
        const last = ms[ms.length - 1] || null;
        return { ...c, members: c.members.length, peer: c.kind === "private" ? P(c.members.find((x) => x !== "me")) : null, peerRead: db.peerRead[c.id] || "", last,
          unread: ms.filter((m) => m.sender_id !== "me" && m.created_at > (db.read[c.id] || "")).length };
      }).sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || ((b.last?.id || 0) - (a.last?.id || 0)));
    },
    async messages(chatId) { db.read[chatId] = now(); save(); return db.messages.filter((m) => m.chat_id === chatId); },
    markRead(chatId) { db.read[chatId] = now(); save(); },
    async send(chatId, m) { const r = push({ chat_id: chatId, sender_id: "me", kind: m.kind || "text", body: m.body ?? null, payload: m.payload || {}, reply_to: m.reply_to || null }); const c = db.chats.find((x) => x.id === chatId); if (c && m.kind !== "call") autoReply(c, r); return r; },
    async remove(id) { db.messages = db.messages.filter((m) => m.id !== id); save(); },
    async sendGift(chatId, gift, note) {
      const g = GIFTS.find((x) => x.id === gift); const me = P("me");
      if (me.coins < g.price) throw new Error("Недостаточно монет");
      me.coins -= g.price;
      const c = db.chats.find((x) => x.id === chatId); const to = c.members.find((x) => x !== "me") || "me";
      db.gifts.push({ id: Date.now(), gift_id: gift, from_id: "me", to_id: to, note, created_at: now() });
      const r = push({ chat_id: chatId, sender_id: "me", kind: "gift", body: note || null, payload: { gift, price: g.price } });
      autoReply(c, r); return me;
    },
    async buyPremium() {
      const me = P("me"); const price = C.premiumPrice || 300;
      if (me.coins < price) throw new Error("Недостаточно монет");
      me.coins -= price; me.premium_until = new Date(Math.max(Date.now(), Date.parse(me.premium_until || 0)) + 30 * 864e5).toISOString(); save(); return me;
    },
    async giftsOf(id) { return db.gifts.filter((g) => g.to_id === id).reverse(); },
    async openPrivate(other) {
      if (other === "me") return "saved";
      let c = db.chats.find((x) => x.kind === "private" && x.members.includes(other));
      if (!c) { c = { id: "c-" + other, kind: "private", members: ["me", other] }; db.chats.push(c); save(); }
      return c.id;
    },
    async createGroup(title, members) { const c = { id: "g" + Date.now(), kind: "group", title, members: ["me", ...members] }; db.chats.push(c); push({ chat_id: c.id, sender_id: "me", kind: "system", body: "Группа создана" }); return c.id; },
    signal() {}, joinChat() {}, typing() {},
    // для админ-демо: начислить монеты
    _coins(n) { P("me").coins += n; save(); },
  };
  return api;
}

export async function createApi() { return DEMO ? demo() : supa(); }
