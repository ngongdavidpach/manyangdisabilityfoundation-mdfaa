import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type PublishedPages = Record<string, Record<string, any>>;

export const getPublishedSiteContent = createServerFn({ method: "GET" }).handler(async (): Promise<PublishedPages> => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) return {};
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.from("page_settings").select("page_key, content")
    .eq("published", true).in("page_key", ["home", "about", "programs", "gallery", "news", "donate", "get-involved", "contact", "request", "footer", "foundation", "navigation", "csr-sponsorship"]).limit(30);
  if (error) throw new Error("Public page content could not be loaded.");
  return Object.fromEntries((data ?? []).map(row => [row.page_key, row.content ?? {}])) as PublishedPages;
});