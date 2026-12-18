import Link from "next/link";
import { MODULES } from "@/lib/modules";
import { SignOutButton } from "@/components/SignOutButton";

// Each contact icon is a full white circle with the logo knocked out, so the background shows through the shape.
function CutoutIcon({ id, cut, label, href }: { id: string; cut: React.ReactNode; label: string; href?: string }) {
  const svg = (
    <svg viewBox="0 0 24 24" className="h-16 w-16" aria-hidden>
      <defs>
        <mask id={id}>
          <rect width="24" height="24" fill="white" />
          {cut}
        </mask>
      </defs>
      <circle cx="12" cy="12" r="12" fill="white" mask={`url(#${id})`} />
    </svg>
  );
  if (href) {
    return (
      <a href={href} aria-label={label} title={label} className="rounded-full transition duration-200 hover:scale-105 active:scale-95">
        {svg}
      </a>
    );
  }
  // Placeholder only: no link yet.
  return (
    <span aria-label={`${label} (coming soon)`} title={`${label} (coming soon)`} className="rounded-full">
      {svg}
    </span>
  );
}

const FACEBOOK_CUT = <path fill="black" d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3V14h2.7v8z" />;
const YOUTUBE_CUT = (
  <>
    <rect x="2" y="5" width="20" height="14" rx="4" fill="black" />
    <polygon points="10,9 15,12 10,15" fill="white" />
  </>
);
const WHATSAPP_CUT = (
  <>
    <circle cx="12" cy="11" r="7" fill="black" />
    <polygon points="6,16 3,21 9.5,18" fill="black" />
  </>
);
const MAIL_CUT = (
  <>
    <rect x="3" y="6" width="18" height="12" rx="2" fill="black" />
    <polyline points="3.5,7 12,13 20.5,7" fill="none" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
  </>
);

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

        <footer className="mt-auto flex justify-center pb-6 pt-16">
          <div className="flex items-center gap-5 rounded-[28px] bg-brand-800/70 px-7 py-5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.35)] ring-1 ring-white/10">
            <CutoutIcon id="cut-facebook" label="Facebook" cut={FACEBOOK_CUT} />
            <CutoutIcon id="cut-youtube" label="YouTube" cut={YOUTUBE_CUT} />
            <CutoutIcon id="cut-whatsapp" label="WhatsApp" cut={WHATSAPP_CUT} />
            <CutoutIcon id="cut-mail" label="Email eldon@capeparts.com" cut={MAIL_CUT} href="mailto:eldon@capeparts.com?subject=Import%20IQ" />
          </div>
        </footer>
      </main>
    </div>
  );
}
