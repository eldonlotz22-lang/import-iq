"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");
    setBusy(true);
    const supabase = createSupabaseBrowserClient(false);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setExpired(true);
      return setError("This reset link has expired or was already used.");
    }
    router.replace("/");
    router.refresh();
  }

  const input = "w-full rounded-[12px] border border-[#B9CCE0] bg-brand-50 px-4 py-3 text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-300";
  return (
    <AuthCard title="Set new password">
      <form className="flex flex-col gap-5" onSubmit={save}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-brand-800">New password</label>
          <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm" className="text-xs font-semibold uppercase tracking-wide text-brand-800">Confirm password</label>
          <input id="confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} />
        </div>
        {error && <p role="alert" className="text-center text-sm font-medium text-red-700">{error}</p>}
        <button type="submit" disabled={busy}
          className="w-full rounded-[14px] bg-brand-900 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition duration-200 hover:bg-brand-800 disabled:opacity-60">
          {busy ? "Saving..." : "Save password"}
        </button>
      </form>
      {expired && (
        <Link href="/forgot-password" className="mt-5 block w-full rounded-[14px] border border-brand-700 py-3.5 text-center text-sm font-bold uppercase tracking-wider text-brand-900 transition duration-200 hover:bg-brand-100">
          Send a new reset link
        </Link>
      )}
    </AuthCard>
  );
}
