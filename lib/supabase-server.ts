import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./supabase-config";

export async function createSupabaseServerClient(responseHeaders?: Headers) {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseConfig();

  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet, headers) {
        for (const [name, value] of Object.entries(headers)) {
          responseHeaders?.set(name, value);
        }
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch (error) {
          // Server Components only read cookies. Proxy refreshes those requests.
          if (!(error instanceof Error) || !error.message.includes("Cookies can only be modified")) {
            throw error;
          }
        }
      },
    },
  });
}
