// Volna — вход через Telegram-бота.
// POST {action:"start"}                 -> {nonce, link}
// POST {action:"verify", nonce, code}   -> {email, password}  (клиент делает signInWithPassword)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const BOT = Deno.env.get("TG_BOT_USERNAME")!; // без @
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function rnd(n: number) {
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  return [...a].map((b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json();

    if (body.action === "start") {
      const nonce = rnd(24);
      await admin.from("login_codes").delete().lt("expires_at", new Date().toISOString());
      const { error } = await admin.from("login_codes").insert({ nonce });
      if (error) throw error;
      return json({ nonce, link: `https://t.me/${BOT}?start=login_${nonce}` });
    }

    if (body.action === "status") {
      const { data } = await admin.from("login_codes").select("tg_id,tg_name").eq("nonce", body.nonce).maybeSingle();
      return json({ ready: !!data?.tg_id, name: data?.tg_name ?? null });
    }

    if (body.action === "verify") {
      const { nonce, code } = body;
      const { data: row } = await admin.from("login_codes").select("*").eq("nonce", nonce).maybeSingle();
      if (!row || !row.tg_id) return json({ error: "Сначала откройте бота и нажмите «Старт»" }, 400);
      if (new Date(row.expires_at) < new Date()) return json({ error: "Код устарел, начните заново" }, 400);
      if (row.attempts >= 5) return json({ error: "Слишком много попыток" }, 429);
      if ((await sha(String(code).trim() + nonce)) !== row.code_hash) {
        await admin.from("login_codes").update({ attempts: row.attempts + 1 }).eq("nonce", nonce);
        return json({ error: "Неверный код" }, 400);
      }
      await admin.from("login_codes").delete().eq("nonce", nonce);

      const email = `tg${row.tg_id}@users.volna.app`;
      const password = rnd(32);
      const { data: prof } = await admin.from("profiles").select("id").eq("tg_id", row.tg_id).maybeSingle();
      if (prof) {
        const { error } = await admin.auth.admin.updateUserById(prof.id, { password });
        if (error) throw error;
      } else {
        // свободен ли username из Telegram?
        let username: string | null = row.tg_username ?? null;
        if (username) {
          const { data: taken } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
          if (taken || !/^[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(username)) username = null;
        }
        const { error } = await admin.auth.admin.createUser({
          email, password, email_confirm: true,
          user_metadata: { tg_id: String(row.tg_id), name: row.tg_name ?? "Пользователь", username },
        });
        if (error) throw error;
      }
      return json({ email, password });
    }
    return json({ error: "unknown action" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
