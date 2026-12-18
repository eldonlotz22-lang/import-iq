"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { CheckBox } from "@/components/ui/CheckBox";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    document.cookie = `import_iq_remember=${remember ? 1 : 0}; path=/; max-age=31536000; SameSite=Lax`;
    const supabase = createSupabaseBrowserClient(remember);
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (authError) {
      setError("Email or password is not right.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-brand-900 px-4 py-10">
      {/* Decorative waves, towards the bottom */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64">
        <div className="absolute -bottom-20 -left-16 h-72 w-[130%] rounded-[50%] bg-brand-800/60" />
        <div className="absolute -bottom-28 right-[-25%] h-72 w-[130%] rounded-[50%] bg-brand-700/40" />
      </div>

      <div className="relative z-10 mb-8 flex w-full max-w-[560px] shrink-0 justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-auto w-[80vw] max-w-[520px] shrink-0" />
      </div>
      <main className="relative z-10 w-full max-w-[410px] rounded-[28px] bg-white px-7 py-9 shadow-[0_24px_60px_-20px_rgba(11,53,94,0.45)] sm:px-9">
        <div className="mb-7 text-center">
          <h1 className="mt-5 text-xl font-bold uppercase tracking-wide text-brand-900">Welcome back</h1>
        </div>

        <form className="flex flex-col gap-5" onSubmit={signIn}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-brand-800">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.co.za"
              className="rounded-[12px] border border-[#B9CCE0] bg-brand-50 px-4 py-3 text-brand-900 placeholder:text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-brand-800">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[12px] border border-[#B9CCE0] bg-brand-50 py-3 pl-4 pr-12 text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-brand-700 transition duration-200 hover:bg-brand-100"
              >
                {showPassword ? <EyeOff size={18} strokeWidth={1.5} aria-hidden /> : <Eye size={18} strokeWidth={1.5} aria-hidden />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <CheckBox label="Remember me" checked={remember} onChange={setRemember} />
            <Link href="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">
              Forgot password
            </Link>
          </div>

          {error && <p role="alert" className="text-center text-sm font-medium text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 w-full rounded-[14px] bg-brand-900 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition duration-200 hover:bg-brand-800 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>

          <div className="text-center">
            <span className="cursor-not-allowed text-sm font-semibold uppercase tracking-wide text-muted" aria-disabled="true" title="Accounts are added by the administrator">
              Create account
            </span>
          </div>
        </form>
      </main>
    </div>
  );
}
