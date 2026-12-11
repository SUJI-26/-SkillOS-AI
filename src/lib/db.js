import { createClient } from "@supabase/supabase-js";

// SkillOS AI public project URL
const url = "https://vmyrsuzwqxzrnxjwmgud.supabase.co";

// Read public API key
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

console.log("Supabase URL:", url);
console.log("Supabase Key loaded:", Boolean(key));

export const db = key ? createClient(url, key) : null;

// Database response handler
export function unwrap(r) {
  if (r.error) {
    throw new Error(r.error.message);
  }

  return r.data;
}

// AI Edge Function
export async function ai(action, payload) {
  if (!db) {
    throw new Error("Supabase is not configured");
  }

  const r = await db.functions.invoke("ai", {
    body: {
      action,
      ...payload,
    },
  });

  if (r.error) {
    let msg = r.error.message;

    try {
      const body = await r.error.context.json();
      msg = body.error || msg;
    } catch {}

    throw new Error(msg);
  }

  if (r.data?.error) {
    throw new Error(r.data.error);
  }

  return r.data;
}