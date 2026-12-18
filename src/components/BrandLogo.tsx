// Coastal Components logo. Sits on a white chip so it reads on the dark blue home screen too.
export function BrandLogo({ height = 40 }: { height?: number }) {
  return (
    <span className="inline-flex items-center rounded-xl bg-white px-2.5 py-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/coastal-components-logo.png" alt="Coastal Components" style={{ height }} className="block w-auto" />
    </span>
  );
}
