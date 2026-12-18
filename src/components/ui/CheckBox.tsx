"use client";

import { useId } from "react";

// Custom checkbox: white box, thick blue outline, handwritten-style tick that reaches past the corner.
export function CheckBox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="group flex cursor-pointer select-none items-center gap-2.5 text-sm text-brand-900">
      <input
        id={id}
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="relative flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-[6px] border-[3px] border-brand-900 bg-white transition duration-200 group-hover:border-brand-700 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300">
        <svg
          viewBox="0 0 40 40"
          aria-hidden
          className={`pointer-events-none absolute -right-1 -top-1.5 h-6 w-6 transition-all duration-200 ${
            checked ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          <path
            d="M6 22 C12 26, 15 31, 17 34 C21 24, 28 12, 36 4"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 22 C12 26, 15 31, 17 34 C21 24, 28 12, 36 4"
            fill="none"
            stroke="#2684D9"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{label}</span>
    </label>
  );
}
