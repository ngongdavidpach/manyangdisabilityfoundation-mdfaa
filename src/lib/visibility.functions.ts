import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type VisibilityFlags = { csrVisible: boolean; showPartnership: boolean };

/** Only published page settings can make a public page or partnership section visible. */
export const getVisibilityFlags = createServerFn({ method: "GET" }).handler(
  async (): Promise<VisibilityFlags> => {
    try {
      const supabase = createClient<Database>(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_PUBLISHABLE_KEY!,
        { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
      );
      const { data } = await supabase
        .from("page_settings")
        .select("page_key, content")
        .eq("published", true)
        .in("page_key", ["csr-sponsorship"]);
      const get = (k: string) => (data?.find((r) => r.page_key === k)?.content ?? {}) as any;
      return {
        csrVisible: !!data?.length && get("csr-sponsorship").visible !== false,
        showPartnership: !!data?.length && get("csr-sponsorship").showPartnership !== false,
      };
    } catch {
      return { csrVisible: false, showPartnership: false };
    }
  },
);
