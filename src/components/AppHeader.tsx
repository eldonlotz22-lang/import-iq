import Link from "next/link";
import { House } from "lucide-react";

// Top banner used on every page. Matches the homepage: navy with the same curved wave shapes.
export default function AppHeader() {
  return (
    <header className="sticky top-0 z-20 overflow-hidden border-b border-brand-800 bg-brand-900 text-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-20">
        <div className="absolute -bottom-10 -left-6 h-20 w-[120%] rounded-[50%] bg-brand-800/60" />
        <div className="absolute -bottom-12 right-[-20%] h-20 w-[120%] rounded-[50%] bg-brand-700/40" />
      </div>
      <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-12 w-auto sm:h-14" />
        <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
      </div>
    </header>
  );
}
