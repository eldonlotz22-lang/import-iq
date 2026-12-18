"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { House, Upload } from "lucide-react";
import * as XLSX from "xlsx";
import { FIELDS, guessMapping, validate, type ImportKind, type Mapping } from "@/lib/import/engine";

type Parsed = { fileName: string; headers: string[]; rows: string[][]; sheetName: string };

const KIND_LABEL: Record<ImportKind, string> = {
  stock: "Stock master",
  xref: "Cross-reference sheet",
};

async function readFile(file: File): Promise<Parsed> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: "array" });
  const sheetName = wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const grid = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, raw: false, defval: "", blankrows: false });
  const [headerRow = [], ...body] = grid;
  const headers = headerRow.map((h) => String(h ?? "").trim());
  const rows = body.map((r) => headers.map((_, i) => String(r[i] ?? "").trim()));
  return { fileName: file.name, headers, rows: rows.filter((r) => r.some((c) => c !== "")), sheetName };
}

function Badge({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: React.ReactNode }) {
  const cls = {
    ok: "bg-brand-100 text-brand-800",
    warn: "bg-amber-50 text-amber-800",
    bad: "bg-red-50 text-red-700",
    muted: "bg-brand-50 text-muted",
  }[tone];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

export default function DataImportsPage() {
  const [kind, setKind] = useState<ImportKind>("stock");
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [mapping, setMapping] = useState<Mapping>({});
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const p = await readFile(file);
      if (p.headers.length === 0 || p.rows.length === 0) {
        setError("The first sheet has no header row or no data rows.");
        setParsed(null);
      } else {
        setParsed(p);
        setMapping(guessMapping(p.headers, kind));
      }
    } catch {
      setError("That file could not be read. Use .xlsx, .xls or .csv.");
      setParsed(null);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setParsed(null);
    setMapping({});
    setError("");
  }

  const result = useMemo(() => (parsed ? validate(parsed.rows, kind, mapping) : null), [parsed, mapping, kind]);
  const requiredMissing = FIELDS[kind].some((f) => f.required && (mapping[f.key] ?? -1) < 0);
  const hasErrors = !!result && result.summary.withErrors > 0;

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <span className="text-base font-bold tracking-wide">
            IMPORT <span className="text-brand-500">IQ</span>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100 active:scale-[0.98]"
          >
            <House size={16} strokeWidth={1.5} aria-hidden />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Phase 1</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Data Imports</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Files are read in this browser and are not uploaded anywhere. Saving to the database is not connected yet,
            so nothing is stored after you leave the page.
          </p>
        </section>

        {/* Step 1: choose type */}
        <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">1. What are you importing?</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(Object.keys(KIND_LABEL) as ImportKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKind(k);
                  if (parsed) setMapping(guessMapping(parsed.headers, k));
                }}
                className={`rounded-2xl border px-4 py-3 text-left transition duration-200 active:scale-[0.99] ${
                  kind === k ? "border-brand-700 bg-brand-100" : "border-line bg-white hover:bg-brand-50"
                }`}
              >
                <span className="block text-sm font-bold uppercase tracking-wide">{KIND_LABEL[k]}</span>
                <span className="block text-xs text-muted">
                  {k === "stock"
                    ? "One row per CPD stock code"
                    : "Customer reference to CPD stock code, with source columns"}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: file */}
        <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">2. Choose the file</h2>
          {!parsed ? (
            <label className="mt-3 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-brand-500 bg-brand-50 px-4 py-8 text-center transition duration-200 hover:bg-brand-100">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700">
                <Upload size={24} strokeWidth={1.5} aria-hidden />
              </span>
              <span className="font-semibold">{loading ? "Reading file..." : "Choose an Excel or CSV file"}</span>
              <span className="text-xs text-muted">.xlsx, .xls or .csv. The first sheet is used.</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="sr-only"
                disabled={loading}
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50 px-4 py-3">
              <div>
                <p className="font-semibold">{parsed.fileName}</p>
                <p className="text-xs text-muted">
                  Sheet "{parsed.sheetName}" · {parsed.rows.length} data rows · {parsed.headers.length} columns
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-white"
              >
                Choose another file
              </button>
            </div>
          )}
          {error && <p className="mt-3 text-sm font-medium text-red-700">{error}</p>}
        </section>

        {/* Step 3: mapping */}
        {parsed && (
          <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">3. Match the columns</h2>
            <p className="mt-1 text-xs text-muted">Columns were matched by name where possible. Check each one.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {FIELDS[kind].map((f) => (
                <label key={f.key} className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">
                    {f.label} {f.required && <span className="text-red-700">*</span>}
                  </span>
                  <select
                    value={mapping[f.key] ?? -1}
                    onChange={(e) => setMapping({ ...mapping, [f.key]: Number(e.target.value) })}
                    className="rounded-xl border border-line bg-brand-50 px-3 py-2.5 text-brand-900 focus:border-brand-500 focus:outline-none"
                  >
                    <option value={-1}>Not in this file</option>
                    {parsed.headers.map((h, i) => (
                      <option key={`${h}-${i}`} value={i}>
                        {h || `(column ${i + 1})`}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </section>
        )}

        {/* Step 4: review */}
        {parsed && result && (
          <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">4. Review before saving</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Rows" value={result.summary.total} />
              <Stat label="Clean" value={result.summary.clean} tone="ok" />
              <Stat label="With warnings" value={result.summary.withWarnings} tone="warn" />
              <Stat label="With errors" value={result.summary.withErrors} tone="bad" />
            </div>

            <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2">Row</th>
                    {FIELDS[kind].map((f) => (
                      <th key={f.key} className="px-3 py-2">{f.label}</th>
                    ))}
                    <th className="px-3 py-2">Check</th>
                  </tr>
                </thead>
                <tbody>
                  {result.checked.slice(0, 50).map((r) => (
                    <tr key={r.line} className="border-t border-line align-top">
                      <td className="px-3 py-2 text-muted">{r.line}</td>
                      {FIELDS[kind].map((f) => (
                        <td key={f.key} className="px-3 py-2">{r.values[f.key] || <span className="text-muted">-</span>}</td>
                      ))}
                      <td className="px-3 py-2">
                        {r.errors.length > 0 ? (
                          <Badge tone="bad">{r.errors[0]}</Badge>
                        ) : r.warnings.length > 0 ? (
                          <Badge tone="warn">{r.warnings[0]}</Badge>
                        ) : (
                          <Badge tone="ok">OK</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.checked.length > 50 && (
              <p className="mt-2 text-xs text-muted">Showing the first 50 of {result.checked.length} rows.</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled
                className="rounded-xl bg-brand-900 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white opacity-50"
              >
                Save import
              </button>
              <p className="text-xs text-muted">
                {requiredMissing
                  ? "Map every required column first."
                  : hasErrors
                    ? "Fix or remove rows with errors before saving."
                    : "Saving is not connected yet. It will switch on when the database is set up."}
              </p>
            </div>
          </section>
        )}

        <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">Import history</h2>
          <p className="mt-2 text-muted">History appears here once saving is connected. Nothing has been saved yet.</p>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "ok" | "warn" | "bad" }) {
  const color = tone === "ok" ? "text-brand-700" : tone === "warn" ? "text-amber-700" : tone === "bad" ? "text-red-700" : "text-brand-900";
  return (
    <div className="rounded-2xl bg-brand-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
