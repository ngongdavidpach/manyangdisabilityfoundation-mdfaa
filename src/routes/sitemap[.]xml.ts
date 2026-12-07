import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { canonicalUrl, escapeXml } from "@/lib/siteUrls";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/about", changefreq: "monthly", priority: "0.8" },
          { path: "/staff", changefreq: "monthly", priority: "0.7" },
          { path: "/programs", changefreq: "monthly", priority: "0.8" },
          { path: "/field-reports", changefreq: "monthly", priority: "0.7" },
          { path: "/accountability", changefreq: "monthly", priority: "0.7" },
          { path: "/donors", changefreq: "weekly", priority: "0.6" },
          { path: "/supporters", changefreq: "monthly", priority: "0.6" },
          { path: "/gallery", changefreq: "monthly", priority: "0.6" },
          { path: "/news", changefreq: "weekly", priority: "0.7" },
          { path: "/get-involved", changefreq: "monthly", priority: "0.7" },
          { path: "/donate", changefreq: "monthly", priority: "0.9" },
          { path: "/request", changefreq: "monthly", priority: "0.7" },
          { path: "/guides/free-medical-equipment", changefreq: "monthly", priority: "0.7" },
          { path: "/guides/donate-supplies", changefreq: "monthly", priority: "0.7" },
          { path: "/guides/mobility-aid-grants", changefreq: "monthly", priority: "0.7" },
          { path: "/faq/donations", changefreq: "monthly", priority: "0.7" },
          { path: "/news/archive", changefreq: "weekly", priority: "0.6" },
          { path: "/csr-sponsorship", changefreq: "monthly", priority: "0.7" },
          { path: "/contact", changefreq: "monthly", priority: "0.7" },
          { path: "/events", changefreq: "weekly", priority: "0.7" },
          { path: "/privacy", changefreq: "yearly", priority: "0.3" },
          { path: "/privacy/emails", changefreq: "yearly", priority: "0.3" },
          { path: "/cookie-settings", changefreq: "yearly", priority: "0.3" },
          { path: "/portal/coordinators", changefreq: "monthly", priority: "0.4" },
          { path: "/portal/fundraisers", changefreq: "monthly", priority: "0.4" },

        ];
        // Use only published records. Fail closed rather than silently emitting an incomplete sitemap.
        try {
          const { createClient } = await import("@supabase/supabase-js");
          const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
          const url = process.env['SUPABASE_URL'];
          if (!key || !url) throw new Error("Missing public site configuration");
          const client = createClient(
            url, key,
            {
              auth: { persistSession: false, autoRefreshToken: false },
              global: { fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
                headers.set("apikey", key);
                return fetch(input, { ...init, headers });
              } },
            },
          );
          for (const table of ["news_articles", "events"] as const) {
            for (let offset = 0; ; offset += 500) {
              const { data: rows, error } = await client.from(table).select("slug")
                .eq("status", "published").order("slug").range(offset, offset + 499);
              if (error) throw error;
              for (const row of rows ?? []) {
                if (typeof row.slug === "string" && row.slug.trim()) entries.push({
                  path: `/${table === "news_articles" ? "news" : "events"}/${encodeURIComponent(row.slug)}`,
                  changefreq: table === "news_articles" ? "monthly" : "weekly", priority: "0.6",
                });
              }
              if (!rows || rows.length < 500) break;
            }
          }

          // Program pages (admin-editable focus areas)
          const { data: programsPage, error: programsError } = await client
            .from("page_settings")
            .select("content")
            .eq("page_key", "programs")
            .eq("published", true)
            .maybeSingle();
          if (programsError) throw programsError;
          const { normalizeFocusAreas } = await import("@/ported/lib/focusAreas");
          for (const p of normalizeFocusAreas(
            (programsPage?.content as { focusAreas?: unknown } | null)?.focusAreas,
          )) {
            if (p.slug) {
              entries.push({ path: `/programs/${encodeURIComponent(p.slug)}`, changefreq: "monthly", priority: "0.7" });
            }
          }
          const { data: csrRow, error: csrError } = await client
            .from("page_settings")
            .select("content")
            .eq("page_key", "csr-sponsorship")
            .eq("published", true)
            .maybeSingle();
          if (csrError) throw csrError;
          if (!csrRow || (csrRow.content as { visible?: boolean } | null)?.visible === false) {
            const i = entries.findIndex((e) => e.path === "/csr-sponsorship");
            if (i >= 0) entries.splice(i, 1);
          }
        } catch (error) {
          console.error("Sitemap content read failed", error);
          return new Response("Sitemap temporarily unavailable", { status: 503, headers: { "Retry-After": "300", "Cache-Control": "no-store" } });
        }

        const unique = Array.from(new Map(entries.map(entry => [canonicalUrl(entry.path), entry])).values());
        const urls = unique.map((e) =>
          [
            `  <url>`,
            `    <loc>${escapeXml(canonicalUrl(e.path))}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
