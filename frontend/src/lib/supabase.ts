/**
 * petaarti — Supabase Client (Frontend)
 * Client-side Supabase connection for auth and real-time subscriptions
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Lightweight client for frontend use (no heavy SDK needed for MVP)
export async function supabaseQuery(
  table: string,
  method: "GET" | "POST" | "PATCH" = "GET",
  params?: Record<string, string>,
  body?: unknown
) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  const res = await fetch(url.toString(), {
    method,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: method === "POST" ? "return=representation" : "return=minimal",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) throw new Error(`Supabase error: ${res.status}`);
  return res.json();
}
