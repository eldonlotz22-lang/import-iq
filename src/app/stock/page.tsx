import Link from "next/link";
import { House } from "lucide-react";
import { findModule } from "@/lib/modules";

// STOCK holds everything about stock: cross-references, stock enquiry, data imports and recipes.
const SECTIONS = [
  { slug: "parts", note: "All part numbers, their cross-references and OE numbers." },
  { slug: "stock-enquiry", note: "On hand, reserved, available and on order." },
  { slug: "data-imports", note: "Load stock and reference files." },
  { slug: "manufacturing", note: "A part number that holds its recipe." },
] as const;

export default function StockPage() {
  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-brand-800 bg-brand-900 px-4 py-3 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-12 w-auto sm:h-14" />
        <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Stock</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Stock</h1>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SECTIONS.map((s) => {
            const mod = findModule(s.slug);
            if (!mod) return null;
            return (
              <Link key={s.slug} href={`/${s.slug}`} className="rounded-[20px] border border-line bg-white p-5 shadow-sm transition duration-200 hover:bg-brand-100 active:scale-[0.98]">
                <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">{mod.label}</h2>
                <p className="mt-2 text-muted">{s.note}</p>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}
