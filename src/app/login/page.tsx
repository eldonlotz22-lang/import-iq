"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { CheckBox } from "@/components/ui/CheckBox";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-brand-900 px-4 py-10">
      {/* Decorative waves, towards the bottom */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64">
        <div className="absolute -bottom-20 -left-16 h-72 w-[130%] rounded-[50%] bg-brand-800/60" />
        <div className="absolute -bottom-28 right-[-25%] h-72 w-[130%] rounded-[50%] bg-brand-700/40" />
      </div>

      <main className="relative z-10 w-full max-w-[410px] rounded-[28px] bg-white px-7 py-9 shadow-[0_24px_60px_-20px_rgba(11,53,94,0.45)] sm:px-9">
        <div className="mb-7 text-center">
          <p className="text-lg font-bold tracking-wide text-brand-900">
            IMPORT <span className="text-brand-500">IQ</span>
          </p>
          <h1 className="mt-5 text-xl font-bold uppercase tracking-wide text-brand-900">Welcome back</h1>
        </div>

        <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-brand-800">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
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
            <span className="cursor-not-allowed text-sm font-medium text-muted" aria-disabled="true" title="Available once sign-in is connected">
              Forgot password
            </span>
          </div>

          <button
            type="submit"
            disabled
            className="mt-1 w-full rounded-[14px] bg-brand-900 py-3.5 text-sm font-bold uppercase tracking-wider text-white opacity-60 transition duration-200 active:scale-[0.99] disabled:cursor-not-allowed"
          >
            Sign in
          </button>
          <p className="text-center text-xs text-muted">
            Sign-in is not connected yet. It arrives with the database setup.
          </p>

          <div className="text-center">
            <span className="cursor-not-allowed text-sm font-semibold uppercase tracking-wide text-muted" aria-disabled="true" title="Available once sign-in is connected">
              Create account
            </span>
          </div>
        </form>
      </main>

    </div>
  );
}
