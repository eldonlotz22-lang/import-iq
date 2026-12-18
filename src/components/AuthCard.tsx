export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-brand-900 px-4 py-10">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64">
        <div className="absolute -bottom-20 -left-16 h-72 w-[130%] rounded-[50%] bg-brand-800/60" />
        <div className="absolute -bottom-28 right-[-25%] h-72 w-[130%] rounded-[50%] bg-brand-700/40" />
      </div>
      <div className="relative z-10 mb-8 flex w-full max-w-[560px] shrink-0 justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-auto w-[80vw] max-w-[520px] shrink-0" />
      </div>
      <main className="relative z-10 w-full max-w-[410px] rounded-[28px] bg-white px-7 py-9 shadow-[0_24px_60px_-20px_rgba(11,53,94,0.45)] sm:px-9">
        <div className="mb-7 text-center">
          <h1 className=" text-xl font-bold uppercase tracking-wide text-brand-900">{title}</h1>
        </div>
        {children}
      </main>
    </div>
  );
}
