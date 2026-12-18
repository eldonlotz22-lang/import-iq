import { createBrowserClient } from "@supabase/ssr";

// Remember me: a long-lived cookie when ticked, a browser-session cookie when not.
export function createSupabaseBrowserClient(remember = true) {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookieOptions: { maxAge: remember ? 60 * 60 * 24 * 30 : undefined } },
  );
}
