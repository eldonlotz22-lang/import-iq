import Link from "next/link";
import { homeModules } from "@/lib/modules";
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
const TILE_COLOURS: Record<string, [string, string]> = {
  stock: ["#2FB35A", "#0E5A22"],
  vehicles: ["#3B9BF0", "#0A3A7A"],
  "order-converter": ["#FF9A2E", "#C8430A"],
  backorders: ["#F0484C", "#A00F12"],
  "technical-catalogue": ["#A97CFF", "#3F1A86"],
  diagrams: ["#FFD166", "#B07A0A"],
  "stock-reordering": ["#24B8C2", "#0A5F66"],
  "client-database": ["#1F7BE8", "#0B3FA8"],
  parts: ["#2F6BEB", "#0B2F8A"],
  videos: ["#C43BD0", "#5C0F6B"],
  settings: ["#5B6573", "#2A3038"],
  "claim-reports": ["#F2407A", "#9B0F46"],
};

const SHADE = "rgba(0,0,0,0.28)";

const GLYPHS: Record<string, React.ReactNode> = {
  parts: (
    <>
      <circle fill="white" cx="22" cy="26" r="16" />
      <circle fill={SHADE} cx="22" cy="26" r="6" />
      <g fill={SHADE}>
        <circle cx="22" cy="16" r="1.6" />
        <circle cx="31.5" cy="22.9" r="1.6" />
        <circle cx="27.9" cy="34.1" r="1.6" />
        <circle cx="16.1" cy="34.1" r="1.6" />
        <circle cx="12.5" cy="22.9" r="1.6" />
      </g>
      <path fill="white" d="M32 6 L42 10 Q46 14 45 22 L40 22 Q40 16 36 14 L30 12 Z" />
    </>
  ),
  videos: (
    <>
      <rect x="6" y="18" width="36" height="24" rx="3" fill="white" />
      <polygon fill="white" points="4,10 44,10 46,18 2,18" />
      <path d="M10 10 L16 18 M20 10 L26 18 M30 10 L36 18" stroke={SHADE} strokeWidth="2.5" fill="none" />
      <polygon fill={SHADE} points="20,25 20,37 31,31" />
    </>
  ),
  settings: (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} fill="white" x="21" y="2" width="6" height="9" rx="1" transform={`rotate(${i * 45} 24 24)`} />
      ))}
      <circle fill="white" cx="24" cy="24" r="14" />
      <circle fill={SHADE} cx="24" cy="24" r="5.5" />
    </>
  ),
  "stock-reordering": (
    <>
      <path d="M4 8 H10 L16 32 H38" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <polygon fill="white" points="16,14 36,14 34,26 18,26" />
      <circle fill="white" cx="20" cy="40" r="3.2" />
      <circle fill="white" cx="36" cy="40" r="3.2" />
      <path d="M30 4 A8 8 0 0 1 44 12 M44 4 V12 H36" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "client-database": (
    <>
      <circle fill="white" cx="24" cy="15" r="6.5" />
      <path fill="white" d="M11 42 Q11 27 24 27 Q37 27 37 42 Z" />
      <circle fill="white" cx="10" cy="20" r="4.5" />
      <path fill="white" d="M1 40 Q1 30 10 30 Q14 30 16 32 V40 Z" />
      <circle fill="white" cx="38" cy="20" r="4.5" />
      <path fill="white" d="M32 32 Q34 30 38 30 Q47 30 47 40 V40 H32 Z" />
    </>
  ),
  "claim-reports": (
    <>
      <path fill="white" d="M8 4 H28 L36 12 V30 H8 Z" />
      <path d="M13 16 H30 M13 22 H30 M13 28 H24" stroke={SHADE} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path fill="white" stroke={SHADE} strokeWidth="1.2" d="M30 24 L40 20 V32 Q40 41 30 46 Q20 41 20 32 V20 Z" />
      <path d="M25 33 L29 37 L35 29" fill="none" stroke={SHADE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  stock: (
    <>
      <polygon fill="white" points="24,2 36,9 36,24 24,31 12,24 12,9" />
      <polygon fill="white" points="2,24 12,18 22,24 22,38 12,44 2,38" />
      <polygon fill="white" points="26,28 36,22 46,28 46,42 36,48 26,42" />
      <path d="M12 9 L24 16 L36 9 M24 16 V31 M2 24 L12 30 L22 24 M12 30 V44 M26 28 L36 34 L46 28 M36 34 V48" stroke={SHADE} strokeWidth="1.6" fill="none" />
    </>
  ),
  vehicles: (
    <>
      <path fill="white" d="M3 30 Q3 25 8 25 H13 L19 16 Q20 14 23 14 H32 Q34 14 36 16 L41 23 L45 24 Q48 25 48 28 V34 Q48 36 45 36 H4 Q3 36 3 34 Z" />
      <circle fill="white" cx="14" cy="36" r="6.5" />
      <circle fill="white" cx="34" cy="36" r="6.5" />
      <circle fill={SHADE} cx="14" cy="36" r="4.2" />
      <circle fill={SHADE} cx="34" cy="36" r="4.2" />
      <path fill={SHADE} d="M17 23 L21 18 H24 V23 Z M26 18 H31 L37 23 H26 Z" />
    </>
  ),
  "order-converter": (
    <>
      <rect x="8" y="6" width="32" height="38" rx="4" fill="none" stroke="white" strokeWidth="2.6" />
      <rect x="16" y="2" width="16" height="8" rx="2" fill="white" />
      <g stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M13 18 L16 21 L21 16" />
        <path d="M13 27 L16 30 L21 25" />
        <path d="M13 36 L16 39 L21 34" />
        <path d="M26 18 H36 M26 27 H36 M26 36 H36" />
      </g>
    </>
  ),
  backorders: (
    <>
      <circle cx="24" cy="24" r="18" fill="none" stroke="white" strokeWidth="3.6" />
      <path d="M24 13 V24 L31 29" fill="none" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "technical-catalogue": (
    <>
      <path fill="none" stroke="white" strokeWidth="2.6" strokeLinejoin="round" d="M6 12 Q17 8 24 14 Q31 8 42 12 V38 Q31 34 24 40 Q17 34 6 38 Z" />
      <path fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" d="M11 19 Q17 17 22 21 M11 25 Q17 23 22 27 M26 21 Q31 17 37 19 M26 27 Q31 23 37 25" />
    </>
  ),
  diagrams: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="10" fill="white" />
      <circle cx="16" cy="16" r="4.5" fill={SHADE} />
      <path fill={SHADE} d="M4 36 Q11 29 17 33 Q22 38 27 33 Q33 26 44 33 V40 Q44 44 40 44 H8 Q4 44 4 40 Z" />
    </>
  ),
};

function ModuleGlyph({ slug }: { slug: string }) {
  const body = GLYPHS[slug];
  if (!body) return null;
  return (
    <svg viewBox="0 0 48 48" className="h-[64%] w-[64%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)] transition duration-200 group-hover:scale-105" aria-hidden>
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
          {homeModules().map((m) => {
            return (
              <Link
                key={m.slug}
                href={`/${m.slug}`}
                className="group relative flex aspect-[1.15] flex-col items-center justify-between overflow-hidden rounded-[22px] px-3 pb-4 pt-6 text-center text-white shadow-[0_6px_18px_rgba(11,53,94,0.35)] transition duration-200 hover:brightness-110 active:scale-[0.98]"
                style={{ background: `linear-gradient(180deg, ${TILE_COLOURS[m.slug][0]}, ${TILE_COLOURS[m.slug][1]})` }}
              >
                <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[22px] bg-gradient-to-b from-white/35 to-transparent" />
                <span className="relative flex flex-1 items-center justify-center">
                  <ModuleGlyph slug={m.slug} />
                </span>
                <span className="relative text-sm font-extrabold uppercase leading-tight tracking-wide drop-shadow sm:text-base">{m.label}</span>
              </Link>
            );
          })}
          {Array.from({ length: Math.max(0, 12 - homeModules().length) }, (_, i) => (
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
