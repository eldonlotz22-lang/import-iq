import Link from "next/link";
import { notFound } from "next/navigation";
import { House } from "lucide-react";
import { MODULES, findModule } from "@/lib/modules";

export function generateStaticParams() {
  return MODULES.map((m) => ({ slug: m.slug }));
}

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = findModule(slug);
  if (!mod) notFound();
  const Icon = mod.icon;

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 border-b border-brand-800 bg-brand-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <span className="text-base font-bold tracking-wide text-brand-900">
            <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-9 w-auto" />
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-brand-300 text-white px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-900 transition duration-200 hover:bg-brand-800 active:scale-[0.98]"
          >
            <House size={16} strokeWidth={1.5} aria-hidden />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="relative overflow-hidden rounded-[24px] bg-brand-900 p-6 text-white">
          <div aria-hidden className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-800/70" />
          <div aria-hidden className="absolute -bottom-16 left-1/3 h-32 w-72 rounded-[50%] bg-brand-700/40" />
          <div className="relative flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Icon size={28} strokeWidth={1.5} aria-hidden />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Phase {mod.phase}</p>
              <h1 className="text-2xl font-bold uppercase tracking-wide">{mod.label}</h1>
            </div>
          </div>
        </section>

        <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">Status</h2>
          <p className="mt-2 font-semibold text-brand-900">Not built yet</p>
          <p className="mt-1 text-muted">
            This screen is a placeholder. It stays here so the layout can be reviewed before any feature is
            built. Nothing on this page reads or writes business data.
          </p>
        </section>

        <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">Planned</h2>
          <p className="mt-2 text-brand-900">{mod.summary}</p>
        </section>
      </main>
    </div>
  );
}
