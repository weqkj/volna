// Volna — Telegram-бот: коды входа + админ-команды владельца.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TOKEN = Deno.env.get("TG_BOT_TOKEN")!;
const SECRET = Deno.env.get("TG_WEBHOOK_SECRET")!;
const OWNERS = (Deno.env.get("OWNER_TG_IDS") ?? "").split(",").map((s) => s.trim()).filter(Boolean);

async function send(chat: number, text: string) {
  await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML" }),
  });
}
async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function findUser(ref: string) {
  const r = ref.replace(/^@/, "");
  const q = admin.from("profiles").select("id,name,username,coins,premium_until,badges");
  const { data } = /^\d+$/.test(r) ? await q.eq("tg_id", r).maybeSingle() : await q.ilike("username", r).maybeSingle();
  return data;
}

const HELP = `<b>Команды владельца</b>
/coins @user 500 — начислить монеты (можно минус)
/premium @user 30 — выдать премиум на N дней
/badge @user dev — выдать значок
/unbadge @user dev — забрать значок
/badges — список значков
/user @user — информация
/stats — статистика`;

Deno.serve(async (req) => {
  if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== SECRET) return new Response("forbidden", { status: 403 });
  const upd = await req.json();
  const msg = upd.message;
  if (!msg?.text) return new Response("ok");
  const chat = msg.chat.id as number;
  const from = msg.from;
  const [cmd, ...args] = msg.text.trim().split(/\s+/);
  const isOwner = OWNERS.includes(String(from.id));

  try {
    if (cmd === "/start") {
      const p = args[0] ?? "";
      if (p.startsWith("login_")) {
        const nonce = p.slice(6);
        const { data: row } = await admin.from("login_codes").select("nonce,expires_at").eq("nonce", nonce).maybeSingle();
        if (!row || new Date(row.expires_at) < new Date()) {
          await send(chat, "Ссылка устарела. Нажмите «Войти через Telegram» в Volna ещё раз.");
        } else {
          const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
          await admin.from("login_codes").update({
            tg_id: from.id,
            tg_name: [from.first_name, from.last_name].filter(Boolean).join(" "),
            tg_username: from.username ?? null,
            code_hash: await sha(code + nonce),
            attempts: 0,
          }).eq("nonce", nonce);
          await send(chat, `Ваш код для входа в <b>Volna</b>:\n\n<code>${code}</code>\n\nНикому его не сообщайте. Код действует 10 минут.`);
        }
      } else {
        await send(chat, "Привет! Это бот мессенджера <b>Volna</b>. Здесь приходят коды входа.\nМонеты можно купить у @nuxoku." + (isOwner ? "\n\n" + HELP : ""));
      }
      return new Response("ok");
    }

    if (!isOwner) return new Response("ok");

    if (cmd === "/help") await send(chat, HELP);
    else if (cmd === "/badges") {
      const { data } = await admin.from("badge_types").select("*");
      await send(chat, (data ?? []).map((b) => `<code>${b.id}</code> — ${b.title} (${b.shape})`).join("\n"));
    } else if (["/coins", "/premium", "/badge", "/unbadge", "/user"].includes(cmd)) {
      const u = await findUser(args[0] ?? "");
      if (!u) { await send(chat, "Пользователь не найден"); return new Response("ok"); }
      if (cmd === "/coins") {
        const n = parseInt(args[1]); if (!n) throw new Error("укажите число");
        const coins = Math.max(0, u.coins + n);
        await admin.from("profiles").update({ coins }).eq("id", u.id);
        await admin.from("admin_log").insert({ action: "coins", target: u.id, amount: n });
        await send(chat, `✅ ${u.name}: ${n > 0 ? "+" : ""}${n} монет. Баланс: ${coins}`);
      } else if (cmd === "/premium") {
        const d = parseInt(args[1]) || 30;
        const base = Math.max(Date.now(), u.premium_until ? Date.parse(u.premium_until) : 0);
        const until = new Date(base + d * 864e5).toISOString();
        await admin.from("profiles").update({ premium_until: until }).eq("id", u.id);
        await admin.from("admin_log").insert({ action: "premium", target: u.id, amount: d });
        await send(chat, `⭐ ${u.name}: премиум до ${until.slice(0, 10)}`);
      } else if (cmd === "/badge" || cmd === "/unbadge") {
        const b = args[1];
        const { data: bt } = await admin.from("badge_types").select("id").eq("id", b).maybeSingle();
        if (!bt) throw new Error("нет такого значка, см. /badges");
        const set = new Set(u.badges ?? []);
        cmd === "/badge" ? set.add(b) : set.delete(b);
        await admin.from("profiles").update({ badges: [...set] }).eq("id", u.id);
        await send(chat, `${cmd === "/badge" ? "🏅 Выдан" : "Снят"} значок ${b} — ${u.name}`);
      } else {
        await send(chat, `<b>${u.name}</b> @${u.username ?? "—"}\nМонеты: ${u.coins}\nПремиум до: ${u.premium_until?.slice(0, 10) ?? "нет"}\nЗначки: ${(u.badges ?? []).join(", ") || "нет"}`);
      }
    } else if (cmd === "/stats") {
      const { count: users } = await admin.from("profiles").select("*", { count: "exact", head: true });
      const { count: msgs } = await admin.from("messages").select("*", { count: "exact", head: true });
      await send(chat, `Пользователей: ${users}\nСообщений: ${msgs}`);
    }
  } catch (e) {
    await send(chat, "Ошибка: " + (e as Error).message);
  }
  return new Response("ok");
});
