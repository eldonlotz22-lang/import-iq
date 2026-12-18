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

// Solid white illustrated icons for the module tiles. Detail is cut out in the brand blue.
const SOLID = "#ffffff";
function ModuleGlyph({ slug }: { slug: string }) {
  const common = "h-16 w-16 transition duration-200 group-hover:opacity-80";
  const frame = (children: React.ReactNode) => (
    <svg viewBox="0 0 24 24" className={common} aria-hidden fill={SOLID}>
      {children}
    </svg>
  );
  switch (slug) {
    case "vehicles":
      return frame(
        <>
          <path d="M3 13l2-5.5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5L21 13v5a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1z" />
          <path d="M6.6 8.6h10.8l1.1 3.4H5.5z" fill={KNOCK} />
          <circle cx="7" cy="17.5" r="1.6" fill={KNOCK} />
          <circle cx="17" cy="17.5" r="1.6" fill={KNOCK} />
        </>,
      );
    case "stock-enquiry":
      return frame(
        <>
          <polygon points="12,2 21,6.5 12,11 3,6.5" />
          <polygon points="3,8 11,12 11,22 3,17.5" fill-opacity="0.75" />
          <polygon points="13,12 21,8 21,17.5 13,22" fill-opacity="0.5" />
        </>,
      );
    case "order-converter":
      return frame(
        <>
          <rect x="4" y="4" width="16" height="18" rx="2.5" />
          <rect x="8" y="1.5" width="8" height="4.5" rx="1.2" />
          <rect x="7" y="10" width="10" height="1.8" rx=".9" fill={KNOCK} />
          <rect x="7" y="14" width="10" height="1.8" rx=".9" fill={KNOCK} />
          <rect x="7" y="18" width="6" height="1.8" rx=".9" fill={KNOCK} />
        </>,
      );
    case "parts":
      return frame(
        <>
          <rect x="2" y="2" width="10" height="10" rx="2.5" />
          <rect x="12" y="12" width="10" height="10" rx="2.5" fill-opacity="0.6" />
        </>,
      );
    case "data-imports":
      return frame(
        <>
          <polygon points="12,2.5 17.5,9 13.5,9 13.5,14.5 10.5,14.5 10.5,9 6.5,9" />
          <path d="M2.5 13.5h5.3a4.2 4.2 0 0 0 8.4 0h5.3v6.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" />
        </>,
      );
    case "backorders":
      return frame(
        <>
          <circle cx="12" cy="12" r="10.5" />
          <rect x="11" y="5.5" width="2.2" height="7.5" rx="1" fill={KNOCK} />
          <rect x="11" y="11" width="6" height="2.2" rx="1" fill={KNOCK} />
        </>,
      );
    case "manufacturing":
      return frame(
        <path d="M14.7 2.3a5.5 5.5 0 0 0-5.3 7.2L2.9 17a2.6 2.6 0 0 0 3.7 3.7l7.5-6.5a5.5 5.5 0 0 0 7.2-5.3l-3.3 3.3-3.2-.8-.8-3.2z" />
      );
    case "technical-catalogue":
      return frame(
        <>
          <path d="M3.5 4.5A2.5 2.5 0 0 1 6 2h14v16H6a2.5 2.5 0 0 0-2.5 2.5z" />
          <rect x="8" y="6" width="8" height="1.6" rx=".8" fill={KNOCK} />
          <rect x="8" y="9.5" width="8" height="1.6" rx=".8" fill={KNOCK} />
        </>,
      );
    default:
      return frame(<circle cx="12" cy="12" r="10" />);
  }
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
            return (
              <Link
                key={m.slug}
                href={`/${m.slug}`}
                className="group flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-[22px] px-2 py-4 text-center text-white transition duration-200 hover:bg-white/5 active:scale-[0.98] sm:min-h-[170px]"
              >
                <ModuleGlyph slug={m.slug} />
                <span className="text-sm font-extrabold uppercase tracking-wide sm:text-base">{m.label}</span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-brand-300">Phase {m.phase}</span>
              </Link>
            );
          })}
        </nav>

        <footer className="mt-auto flex items-center justify-center gap-7 pb-6 pt-16">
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
