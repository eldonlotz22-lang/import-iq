import Link from "next/link";
import { Mail } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { SignOutButton } from "@/components/SignOutButton";

function Logo({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`text-lg font-bold tracking-wide ${light ? "text-white" : "text-brand-900"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-10 w-auto" />
    </span>
  );
}

export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-brand-900 text-white">
      {/* Decorative waves */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-72">
        <div className="absolute -bottom-24 -left-10 h-80 w-[120%] rounded-[50%] bg-brand-800/60" />
        <div className="absolute -bottom-32 right-[-20%] h-80 w-[120%] rounded-[50%] bg-brand-700/40" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
        <Logo light />
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-brand-300/60 px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-100 sm:inline">
            Prototype
          </span>
          <SignOutButton />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-12 sm:px-8">
        <section className="pb-8 pt-6 text-center sm:pt-10">
          <h1 className="text-3xl font-bold uppercase tracking-wide sm:text-4xl">Welcome back</h1>
          <p className="mt-2 text-brand-300">Cape Parts Distributors</p>
        </section>

        <nav aria-label="Modules" className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.slug}
                href={`/${m.slug}`}
                className="group flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-[22px] bg-white p-4 text-center text-brand-900 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] sm:min-h-[145px]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700 sm:h-14 sm:w-14">
                  <Icon size={26} strokeWidth={1.5} aria-hidden />
                </span>
                <span className="text-xs font-bold uppercase tracking-wide sm:text-sm">{m.label}</span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                  Phase {m.phase}
                </span>
              </Link>
            );
          })}
        </nav>

        <footer className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Contact us</p>
          <a
            href="mailto:eldon@capeparts.com?subject=Import%20IQ"
            className="inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-3 font-semibold text-brand-900 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700"><Mail size={18} strokeWidth={1.5} aria-hidden /></span>
            eldon@capeparts.com
          </a>
        </footer>
      </main>
    </div>
  );
}
