import Link from "next/link";
import { MODULES } from "@/lib/modules";
import { SignOutButton } from "@/components/SignOutButton";

// Official brand marks (Simple Icons, CC0), drawn solid white.
const BRAND = {
  facebook: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  youtube: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
};

// Small, plain white contact icons. Glyphs are solid white; knocked-out detail uses the brand blue.
const KNOCK = "#0b355e";

function MiniIcon({ label, href, children, brand = false, strokeWidth = 1.4 }: { label: string; href?: string; children: React.ReactNode; brand?: boolean; strokeWidth?: number }) {
  const svg = (
    <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="white" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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

// Vector icons for the module tiles: white outline style with isometric boxes like the Stock Enquiry icon.
function ModuleGlyph({ slug }: { slug: string }) {
  const cube = (cx: number, cy: number) => {
    const t = [cx, cy - 6], ur = [cx + 5.2, cy - 3], lr = [cx + 5.2, cy + 3], b = [cx, cy + 6], ll = [cx - 5.2, cy + 3], ul = [cx - 5.2, cy - 3];
    const pts = (...ps: number[][]) => ps.map((q) => q.join(",")).join(" ");
    return (
      <g>
        <polygon points={pts(t, ur, lr, b, ll, ul)} />
        <polyline points={pts(ul, [cx, cy], ur)} />
        <line x1={cx} y1={cy} x2={b[0]} y2={b[1]} />
      </g>
    );
  };
  let body: React.ReactNode;
  switch (slug) {
    case "diagrams":
      body = (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2.5" />
          <circle cx="8.5" cy="8.5" r="1.8" />
          <path d="m21 15-5-5L5 21" />
        </>
      );
      break;
    case "vehicles":
      body = (
        <>
          <path d="M3 14 5 9.2Q5.5 8 6.8 8h10.4q1.3 0 1.8 1.2L21 14v3.2q0 .8-.8.8H19a2.2 2.2 0 0 1-4.4 0H9.4A2.2 2.2 0 0 1 5 18H3.8q-.8 0-.8-.8z" />
          <path d="M6.8 8 8.6 11.5h6.8L17.2 8" />
          <line x1="3" y1="14" x2="21" y2="14" />
        </>
      );
      break;
    case "stock-enquiry":
      body = (
        <>
          {cube(12, 7)}
          {cube(6.5, 16)}
          {cube(17.5, 16)}
        </>
      );
      break;
    case "order-converter":
      body = (
        <>
          <rect x="4" y="4" width="16" height="18" rx="2" />
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M8 11h8M8 15h8M8 19h4" />
        </>
      );
      break;
    case "parts":
      body = (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" />
          <path d="M11 7h3a3 3 0 0 1 3 3v3" />
          <path d="m14.5 11.5 1.5 1.5 1.5-1.5" />
        </>
      );
      break;
    case "data-imports":
      body = (
        <>
          <path d="M3 14v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5" />
          <path d="M12 3v11M7.5 7.5 12 3l4.5 4.5" />
        </>
      );
      break;
    case "backorders":
      body = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </>
      );
      break;
    case "manufacturing":
      body = (
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z" />
      );
      break;
    case "technical-catalogue":
      body = (
        <>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
          <path d="M20 17v4H6.5a2.5 2.5 0 0 1 0-5" />
        </>
      );
      break;
    default:
      body = <circle cx="12" cy="12" r="9" />;
  }
  return (
    <svg viewBox="0 0 24 24" className="h-16 w-16 transition duration-200 group-hover:opacity-80" fill="none" stroke="white" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {body}
    </svg>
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
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-16 w-auto sm:h-20" />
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
          {Array.from({ length: Math.max(0, 12 - MODULES.length) }, (_, i) => (
            <div
              key={`soon-${i}`}
              aria-label="Coming soon"
              className="flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-[22px] border border-dashed border-white/25 px-2 py-4 text-center text-white/60 sm:min-h-[170px]"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-white/30 text-2xl">+</span>
              <span className="text-[11px] font-bold uppercase tracking-wider">Coming soon</span>
            </div>
          ))}
        </nav>

        <footer className="mt-auto flex items-center justify-center gap-7 pb-6 pt-16">
          <MiniIcon label="Facebook" brand>
            <path d={BRAND.facebook} stroke="none" fill="white" />
          </MiniIcon>
          <MiniIcon label="YouTube" brand>
            <path d={BRAND.youtube} stroke="none" fill="white" />
          </MiniIcon>
          <MiniIcon label="WhatsApp" brand>
            <path d={BRAND.whatsapp} stroke="none" fill="white" />
          </MiniIcon>
          <MiniIcon label="Email eldon@capeparts.com" href="mailto:eldon@capeparts.com?subject=Import%20IQ" strokeWidth={2.2}>
            <rect x="1.5" y="4.5" width="21" height="15" rx="2.5" />
            <polyline points="2.5,6 12,13.2 21.5,6" />
          </MiniIcon>
        </footer>
      </main>
    </div>
  );
}
