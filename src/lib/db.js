import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();

const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

console.log("Supabase URL loaded:", Boolean(url));
console.log("Supabase Key loaded:", Boolean(key));

export const db = url && key ? createClient(url, key) : null;

export function unwrap(r) {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

export async function ai(action, payload) {
  if (!db) throw new Error("Supabase is not configured");

  const r = await db.functions.invoke("ai", {
    body: { action, ...payload },
  });

  if (r.error) {
    let msg = r.error.message;

    try {
      const body = await r.error.context.json();
      msg = body.error || msg;
    } catch {}

    throw new Error(msg);
  }

  if (r.data?.error) throw new Error(r.data.error);

  return r.data;
}