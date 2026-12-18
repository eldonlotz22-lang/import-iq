import Link from "next/link";
import { MODULES } from "@/lib/modules";
import { SignOutButton } from "@/components/SignOutButton";

// Small, plain white contact icons. Glyphs are solid white; knocked-out detail uses the brand blue.
const KNOCK = "#0b355e";

function MiniIcon({ label, href, children }: { label: string; href?: string; children: React.ReactNode }) {
  const svg = (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="white" aria-hidden>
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
                <Icon size={64} strokeWidth={2.25} aria-hidden className="transition duration-200 group-hover:opacity-80" />
                <span className="text-sm font-extrabold uppercase tracking-wide sm:text-base">{m.label}</span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-brand-300">Phase {m.phase}</span>
              </Link>
            );
          })}
        </nav>

        <footer className="mt-auto flex items-center justify-center gap-8 pb-6 pt-16">
          <MiniIcon label="Facebook">
            <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3V14h2.7v8z" />
          </MiniIcon>
          <MiniIcon label="YouTube">
            <rect x="2" y="5" width="20" height="14" rx="4" />
            <polygon points="10,9 15,12 10,15" fill={KNOCK} />
          </MiniIcon>
          <MiniIcon label="WhatsApp">
            <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z" />
            <path d="M8.5 7.8c.2-.4.5-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.2 1.6 2.2 2.9 2.9l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.2.5-2 .2-2.1-.8-3.6-2.3-4.4-4.4-.3-.8-.1-1.5.2-2z" fill={KNOCK} />
          </MiniIcon>
          <MiniIcon label="Email eldon@capeparts.com" href="mailto:eldon@capeparts.com?subject=Import%20IQ">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <polyline points="2.5,6 12,13 21.5,6" fill="none" stroke={KNOCK} strokeWidth="1.3" strokeLinejoin="round" />
          </MiniIcon>
        </footer>
      </main>
    </div>
  );
}
