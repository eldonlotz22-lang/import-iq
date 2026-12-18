"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    await createSupabaseBrowserClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }
  return (
    <button type="button" onClick={signOut}
      className="inline-flex items-center gap-2 rounded-xl border border-white/60 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-white/10 active:scale-[0.98]">
      <LogOut size={16} strokeWidth={1.5} aria-hidden />
      Sign out
    </button>
  );
}
