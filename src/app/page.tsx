import Link from "next/link";
import { MODULES } from "@/lib/modules";
import { SignOutButton } from "@/components/SignOutButton";

// Small, plain white contact icons. Glyphs are solid white; knocked-out detail uses the brand blue.
const KNOCK = "#0b355e";

function MiniIcon({ label, href, children }: { label: string; href?: string; children: React.ReactNode }) {
  const svg = (
    <svg viewBox="0 0 24 24" className="h-9 w-9" fill="white" aria-hidden>
      {children}
    </svg>
  );
  if (href) {
    return (
      <a href={href} aria-label={label} title={label} className="transition duration-200 hover:opacity-70 active:scale-95">
        {svg}
      </a>
    );
  }
  // Placeholder only: no link yet.
  return (
    <span aria-label={`${label} (coming soon)`} title={`${label} (coming soon)`} className="opacity-90">
      {svg}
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
                className="group flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-[22px] px-2 py-4 text-center text-white transition duration-200 hover:bg-white/5 active:scale-[0.98] sm:min-h-[170px]"
              >
                <Icon size={64} strokeWidth={2.5} aria-hidden className="transition duration-200 group-hover:opacity-80" />
                <span className="text-sm font-extrabold uppercase tracking-wide sm:text-base">{m.label}</span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-brand-300">Phase {m.phase}</span>
              </Link>
            );
          })}
        </nav>

        <footer className="mt-auto flex items-center justify-center gap-7 pb-6 pt-16">
          <MiniIcon label="Website">
            <g fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round">
              <circle cx="12" cy="12" r="9.6" />
              <ellipse cx="12" cy="12" rx="4.4" ry="9.6" />
              <line x1="2.4" y1="8" x2="21.6" y2="8" />
              <line x1="2.4" y1="16" x2="21.6" y2="16" />
            </g>
          </MiniIcon>
          <MiniIcon label="Facebook">
            <circle cx="12" cy="12" r="11" />
            <path fill={KNOCK} d="M13.2 18.5v-5.6h1.9l.3-2.3h-2.2V9.2c0-.7.2-1.1 1.1-1.1h1.2V6.1c-.2 0-.9-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.7H9.6v2.3h1.9v5.6z" />
          </MiniIcon>
          <MiniIcon label="YouTube">
            <rect x="1" y="4.5" width="22" height="15" rx="4.5" />
            <polygon points="9.5,8.5 16,12 9.5,15.5" fill={KNOCK} />
          </MiniIcon>
          <MiniIcon label="WhatsApp">
            <path d="M12 1.5a10.5 10.5 0 0 0-9 15.9L1.5 22.5l5.3-1.4A10.5 10.5 0 1 0 12 1.5z" />
            <path fill={KNOCK} d="M8.3 7.2c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c.6 1.2 1.6 2.2 2.8 2.8l.7-.6c.2-.2.4-.2.6-.1l1.8.8c.3.1.4.3.4.6v.5c0 .4-.1.6-.5.8-.6.4-1.3.6-2.2.3-2.3-.8-4-2.5-4.8-4.8-.3-.9-.1-1.6.2-2.1z" />
          </MiniIcon>
          <MiniIcon label="Email eldon@capeparts.com" href="mailto:eldon@capeparts.com?subject=Import%20IQ">
            <rect x="1.5" y="4.5" width="21" height="15" rx="2.5" />
            <polygon points="2.5,6 12,13.2 21.5,6 21.5,4.6 12,11.9 2.5,4.6" fill={KNOCK} />
          </MiniIcon>
        </footer>
      </main>
    </div>
  );
}
