import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { SignOutButton } from "@/components/SignOutButton";

// Brand icons are not in the icon library, so simple outline versions are drawn here.
function FacebookIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v3H8v8h3.5v-8H15l.5-3h-4V7.8c0-.5.3-.8.8-.8H15z" />
    </svg>
  );
}

function YouTubeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
    </svg>
  );
}

function Social({ label, children }: { label: string; children: React.ReactNode }) {
  // Placeholder only: no link yet. Shown as a disabled icon with the name for screen readers.
  return (
    <span
      aria-label={`${label} (coming soon)`}
      title={`${label} (coming soon)`}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white/80"
    >
      {children}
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-10 w-auto" />
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-brand-300/60 px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-100 sm:inline">
            Prototype
          </span>
          <SignOutButton />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-8 sm:px-8">
        <section className="pb-8 pt-6 text-center sm:pt-10">
          <h1 className="text-3xl font-bold uppercase tracking-wide sm:text-4xl">Welcome back</h1>
          <p className="mt-2 text-brand-300">Cape Parts Distributors</p>
        </section>

        <nav aria-label="Modules" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.slug}
                href={`/${m.slug}`}
                className="group flex min-h-[130px] flex-col items-center justify-center gap-3 rounded-[22px] px-2 py-4 text-center text-white transition duration-200 hover:bg-white/5 active:scale-[0.98] sm:min-h-[150px]"
              >
                <Icon size={44} strokeWidth={1.25} aria-hidden className="transition duration-200 group-hover:opacity-80" />
                <span className="text-xs font-bold uppercase tracking-wide sm:text-sm">{m.label}</span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-brand-300">Phase {m.phase}</span>
              </Link>
            );
          })}
        </nav>

        <footer className="mt-auto flex flex-col items-center gap-8 pb-6 pt-16">
          <div className="flex items-center gap-4">
            <Social label="Facebook"><FacebookIcon /></Social>
            <Social label="YouTube"><YouTubeIcon /></Social>
            <Social label="WhatsApp"><MessageCircle size={22} strokeWidth={1.5} aria-hidden /></Social>
          </div>
          <a
            href="mailto:eldon@capeparts.com?subject=Import%20IQ"
            aria-label="Email eldon@capeparts.com"
            title="Email eldon@capeparts.com"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 text-white transition duration-200 hover:bg-white/10 active:scale-[0.96]"
          >
            <Mail size={22} strokeWidth={1.5} aria-hidden />
          </a>
        </footer>
      </main>
    </div>
  );
}
