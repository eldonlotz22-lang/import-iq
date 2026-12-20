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
const GLYPH_STROKE = { fill: "none", stroke: "white", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function cubeGlyph(x: number, y: number) {
  const r = 9;
  const pts = [[x, y - r], [x + 8, y - 4.5], [x + 8, y + 4.5], [x, y + r], [x - 8, y + 4.5], [x - 8, y - 4.5]].map((p) => p.join(",")).join(" ");
  return (
    <g>
      <polygon points={pts} {...GLYPH_STROKE} />
      <path d={`M${x - 8} ${y - 4.5} L${x} ${y} L${x + 8} ${y - 4.5}`} {...GLYPH_STROKE} />
      <path d={`M${x} ${y} V${y + r}`} {...GLYPH_STROKE} />
    </g>
  );
}

const GLYPHS: Record<string, React.ReactNode> = {
  stock: <>{cubeGlyph(24, 13)}{cubeGlyph(14, 33)}{cubeGlyph(34, 33)}</>,
  vehicles: (
    <>
      <path d="M6 36 V24 L11 17 H30 L37 24 H42 V36" {...GLYPH_STROKE} />
      <path d="M6 36 H7 M21 36 H27 M41 36 H42" {...GLYPH_STROKE} />
      <path d="M7 36 A7 7 0 0 1 21 36 M27 36 A7 7 0 0 1 41 36" {...GLYPH_STROKE} />
      <circle cx="14" cy="36" r="4" {...GLYPH_STROKE} />
      <circle cx="34" cy="36" r="4" {...GLYPH_STROKE} />
    </>
  ),
  "order-converter": (
    <>
      <rect x="10" y="10" width="28" height="34" rx="4" {...GLYPH_STROKE} />
      <rect x="18" y="4" width="12" height="6" rx="2" {...GLYPH_STROKE} />
      <path d="M17 22 H31 M17 29 H31 M17 36 H26" {...GLYPH_STROKE} />
    </>
  ),
  backorders: (
    <>
      <circle cx="24" cy="24" r="18" {...GLYPH_STROKE} />
      <path d="M24 14 V24 L31 29" {...GLYPH_STROKE} />
    </>
  ),
  "technical-catalogue": (
    <>
      <path d="M24 12 Q16 8 6 10 V40 Q16 38 24 42 Q32 38 42 40 V10 Q32 8 24 12 Z" {...GLYPH_STROKE} />
      <path d="M24 12 V42" {...GLYPH_STROKE} />
    </>
  ),
  diagrams: (
    <>
      <rect x="5" y="8" width="38" height="32" rx="4" {...GLYPH_STROKE} />
      <circle cx="16" cy="18" r="3.5" {...GLYPH_STROKE} />
      <path d="M5 34 L17 24 L26 31 L32 26 L43 35" {...GLYPH_STROKE} />
    </>
  ),
};

function ModuleGlyph({ slug }: { slug: string }) {
  const body = GLYPHS[slug];
  if (!body) return null;
  return (
    <svg viewBox="0 0 48 48" className="h-16 w-16 transition duration-200 group-hover:opacity-80" aria-hidden>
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
          {MODULES.filter((m) => m.home).map((m) => {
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
          {Array.from({ length: Math.max(0, 12 - MODULES.filter((m) => m.home).length) }, (_, i) => (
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
