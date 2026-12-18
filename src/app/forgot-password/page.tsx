"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const supabase = createSupabaseBrowserClient(false);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (err) setError("Could not send the email. Try again in a moment.");
    else setSent(true);
  }

  return (
    <AuthCard title="Reset password">
      {sent ? (
        <div className="flex flex-col gap-4">
          <p className="text-center text-brand-900">If that email has an account, a reset link is on its way.</p>
          <button type="button" onClick={() => { setSent(false); }}
            className="w-full rounded-[14px] border border-brand-700 py-3.5 text-sm font-bold uppercase tracking-wider text-brand-900 transition duration-200 hover:bg-brand-100">
            Resend link
          </button>
        </div>
      ) : (
        <form className="flex flex-col gap-5" onSubmit={send}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-brand-800">Email</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="rounded-[12px] border border-[#B9CCE0] bg-brand-50 px-4 py-3 text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-300" />
          </div>
          {error && <p role="alert" className="text-center text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={busy}
            className="w-full rounded-[14px] bg-brand-900 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition duration-200 hover:bg-brand-800 disabled:opacity-60">
            {busy ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-brand-700 hover:underline">Back to sign in</Link></p>
    </AuthCard>
  );
}
