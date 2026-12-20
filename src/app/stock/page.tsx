import Link from "next/link";
import { House } from "lucide-react";
import { findModule } from "@/lib/modules";
import AppHeader from "@/components/AppHeader";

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
      <AppHeader />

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
