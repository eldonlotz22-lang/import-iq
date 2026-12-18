"use client";

import { BrandLogo } from "@/components/BrandLogo";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { House, Pencil, Plus, Download, Trash2, X } from "lucide-react";
import * as XLSX from "xlsx";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Vehicle = {
  id: string;
  make: string;
  model: string;
  engine_size_l: number | null;
  engine_code: string | null;
  capacity_cc: number | null;
  year_from: number | null;
  year_to_text: string | null;
  status: string | null;
  sources_count: number | null;
  found_in: string | null;
  check_notes: string | null;
  source_file: string;
  source_sheet: string;
  source_row: number;
};

const COLUMNS =
  "id,make,model,engine_size_l,engine_code,capacity_cc,year_from,year_to_text,status,sources_count,found_in,check_notes,source_file,source_sheet,source_row";
const SHOW_LIMIT = 200;

function engineLabel(v: Vehicle) {
  const parts = [
    v.engine_size_l != null ? `${v.engine_size_l} L` : "",
    v.engine_code ?? "",
    v.capacity_cc != null ? `${v.capacity_cc} cc` : "",
  ];
  return parts.filter(Boolean).join(" · ") || "Not recorded";
}

// A year matches when it falls inside the vehicle's range. "Current" or a blank end year means still in production.
function yearMatches(v: Vehicle, year: number) {
  if (v.year_from == null) return false;
  if (year < v.year_from) return false;
  const to = v.year_to_text ? Number(v.year_to_text) : NaN;
  if (Number.isNaN(to)) return true;
  return year <= to;
}

const EMPTY: Omit<Vehicle, "id" | "source_file" | "source_sheet" | "source_row"> = {
  make: "", model: "", engine_size_l: null, engine_code: null, capacity_cc: null,
  year_from: null, year_to_text: null, status: "Manual entry", sources_count: null,
  found_in: null, check_notes: null,
};

const numOrNull = (s: string) => (s.trim() === "" ? null : Number(s));
const textOrNull = (s: string) => (s.trim() === "" ? null : s.trim());

export default function VehiclesPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [rows, setRows] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [engine, setEngine] = useState("");
  const [year, setYear] = useState("");
  const [editing, setEditing] = useState<Vehicle | "new" | null>(null);

  async function loadAll() {
    setLoading(true);
    const all: Vehicle[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase
        .from("vehicles")
        .select(COLUMNS)
        .order("make")
        .order("model")
        .range(from, from + 999);
      if (error) { setMessage(`Could not load vehicles: ${error.message}`); break; }
      all.push(...((data ?? []) as Vehicle[]));
      if (!data || data.length < 1000) break;
    }
    setRows(all);
    setLoading(false);
  }

  useEffect(() => { loadAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const makes = useMemo(() => [...new Set(rows.map((r) => r.make))].sort(), [rows]);
  const models = useMemo(
    () => [...new Set(rows.filter((r) => r.make === make).map((r) => r.model))].sort(),
    [rows, make],
  );
  const engines = useMemo(() => {
    const set = new Set(rows.filter((r) => r.make === make && r.model === model).map(engineLabel));
    return [...set].sort();
  }, [rows, make, model]);

  const filtered = useMemo(() => {
    const y = year ? Number(year) : null;
    return rows.filter((r) =>
      (!make || r.make === make) &&
      (!model || r.model === model) &&
      (!engine || engineLabel(r) === engine) &&
      (y == null || yearMatches(r, y)),
    );
  }, [rows, make, model, engine, year]);

  function pickMake(v: string) { setMake(v); setModel(""); setEngine(""); }
  function pickModel(v: string) { setModel(v); setEngine(""); }

  function exportRows(list: Vehicle[], name: string) {
    const data = list.map((r) => ({
      Make: r.make,
      Model: r.model,
      "Engine size (L)": r.engine_size_l ?? "",
      "Engine code": r.engine_code ?? "",
      "Engine capacity (cc)": r.capacity_cc ?? "",
      "Year from": r.year_from ?? "",
      "Year to": r.year_to_text ?? "",
      Status: r.status ?? "",
      "No. of sources": r.sources_count ?? "",
      "Found in": r.found_in ?? "",
      "Check notes": r.check_notes ?? "",
      "Source file": r.source_file,
      Sheet: r.source_sheet,
      Row: r.source_row,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Vehicles");
    XLSX.writeFile(wb, name);
  }

  async function save(form: Omit<Vehicle, "id" | "source_file" | "source_sheet" | "source_row">) {
    if (!editing) return;
    if (editing === "new") {
      const { data, error } = await supabase
        .from("vehicles")
        .insert({
          ...form,
          source_file: "Manual entry",
          source_sheet: "Manual",
          source_row: Date.now(),
        })
        .select(COLUMNS)
        .single();
      if (error) { setMessage(`Not saved: ${error.message}`); return; }
      setRows((prev) => [...prev, data as Vehicle]);
      setMessage("Vehicle added.");
    } else {
      const { error } = await supabase.from("vehicles").update(form).eq("id", editing.id);
      if (error) { setMessage(`Not saved: ${error.message}`); return; }
      setRows((prev) => prev.map((r) => (r.id === editing.id ? { ...r, ...form } : r)));
      setMessage("Vehicle updated.");
    }
    setEditing(null);
  }

  async function remove(v: Vehicle) {
    if (!window.confirm(`Delete ${v.make} ${v.model} (${engineLabel(v)})? This cannot be undone.`)) return;
    const { error } = await supabase.from("vehicles").delete().eq("id", v.id);
    if (error) { setMessage(`Not deleted: ${error.message}`); return; }
    setRows((prev) => prev.filter((r) => r.id !== v.id));
    setEditing(null);
    setMessage("Vehicle deleted.");
  }

  const selectCls = "rounded-xl border border-line bg-brand-50 px-3 py-2.5 text-brand-900 focus:border-brand-500 focus:outline-none disabled:opacity-50";
  const btn = "inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100 active:scale-[0.98]";
  const btnDark = "inline-flex items-center gap-2 rounded-xl bg-brand-900 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 active:scale-[0.98]";

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <span className="text-base font-bold tracking-wide"><BrandLogo /></span>
          <Link href="/" className={btn}><House size={16} strokeWidth={1.5} aria-hidden /> Home</Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Phase 1</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Vehicles</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Pick make, model, engine and year to see the matching vehicles. {loading ? "Loading..." : `${rows.length} vehicles on file.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-900 transition duration-200 hover:bg-brand-100 active:scale-[0.98]"><Plus size={16} aria-hidden /> Add vehicle</button>
            <button type="button" onClick={() => exportRows(filtered, "vehicles-filtered.xlsx")} disabled={filtered.length === 0} className="inline-flex items-center gap-2 rounded-xl border border-brand-300 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 disabled:opacity-50"><Download size={16} aria-hidden /> Export shown ({filtered.length})</button>
            <button type="button" onClick={() => exportRows(rows, "vehicles-all.xlsx")} disabled={rows.length === 0} className="inline-flex items-center gap-2 rounded-xl border border-brand-300 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 disabled:opacity-50"><Download size={16} aria-hidden /> Export all</button>
          </div>
        </section>

        {message && <p className="text-sm font-medium text-brand-800">{message}</p>}

        <section className="grid gap-3 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Make</span>
            <select value={make} onChange={(e) => pickMake(e.target.value)} className={selectCls}>
              <option value="">All makes</option>
              {makes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Model</span>
            <select value={model} onChange={(e) => pickModel(e.target.value)} disabled={!make} className={selectCls}>
              <option value="">All models</option>
              {models.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Engine</span>
            <select value={engine} onChange={(e) => setEngine(e.target.value)} disabled={!model} className={selectCls}>
              <option value="">All engines</option>
              {engines.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Year</span>
            <input type="number" inputMode="numeric" min={1900} max={2100} placeholder="Any year" value={year} onChange={(e) => setYear(e.target.value)} className={selectCls} />
          </label>
        </section>

        <section className="overflow-hidden rounded-[20px] border border-line bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{filtered.length} match(es){filtered.length > SHOW_LIMIT ? `, showing first ${SHOW_LIMIT}` : ""}</p>
            {(make || model || engine || year) && (
              <button type="button" onClick={() => { setMake(""); setModel(""); setEngine(""); setYear(""); }} className="text-xs font-semibold uppercase tracking-wide text-brand-700 hover:underline">Clear filters</button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2">Make</th>
                  <th className="px-4 py-2">Model</th>
                  <th className="px-4 py-2">Engine</th>
                  <th className="px-4 py-2">Years</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Notes</th>
                  <th className="px-4 py-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, SHOW_LIMIT).map((r) => (
                  <tr key={r.id} className="border-t border-line align-top">
                    <td className="px-4 py-2 font-semibold">{r.make}</td>
                    <td className="px-4 py-2">{r.model}</td>
                    <td className="px-4 py-2">{engineLabel(r)}</td>
                    <td className="px-4 py-2">{r.year_from ?? "-"} – {r.year_to_text ?? "-"}</td>
                    <td className="px-4 py-2">{r.status ?? "-"}</td>
                    <td className="px-4 py-2 text-muted">{r.check_notes ?? ""}</td>
                    <td className="px-4 py-2 text-right">
                      <button type="button" onClick={() => setEditing(r)} className={btn}><Pencil size={14} aria-hidden /> Edit</button>
                    </td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted">No vehicles match these choices.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {editing && (
        <VehicleForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSave={save}
          onDelete={editing === "new" ? undefined : () => remove(editing)}
        />
      )}
    </div>
  );
}

function VehicleForm({
  initial,
  onCancel,
  onSave,
  onDelete,
}: {
  initial: Vehicle | null;
  onCancel: () => void;
  onSave: (f: Omit<Vehicle, "id" | "source_file" | "source_sheet" | "source_row">) => void;
  onDelete?: () => void;
}) {
  const start = initial ?? { ...EMPTY, id: "", source_file: "", source_sheet: "", source_row: 0 };
  const [f, setF] = useState({
    make: start.make,
    model: start.model,
    engine_size_l: start.engine_size_l == null ? "" : String(start.engine_size_l),
    engine_code: start.engine_code ?? "",
    capacity_cc: start.capacity_cc == null ? "" : String(start.capacity_cc),
    year_from: start.year_from == null ? "" : String(start.year_from),
    year_to_text: start.year_to_text ?? "",
    status: start.status ?? "",
    found_in: start.found_in ?? "",
    check_notes: start.check_notes ?? "",
  });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const input = "rounded-xl border border-line bg-brand-50 px-3 py-2.5 text-brand-900 focus:border-brand-500 focus:outline-none";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.make.trim() || !f.model.trim()) { setErr("Make and model are required."); return; }
    if (f.year_from && !/^\d{4}$/.test(f.year_from)) { setErr("Year from must be four digits."); return; }
    if (f.engine_size_l && Number.isNaN(Number(f.engine_size_l))) { setErr("Engine size must be a number."); return; }
    setErr("");
    onSave({
      make: f.make.trim(),
      model: f.model.trim(),
      engine_size_l: numOrNull(f.engine_size_l),
      engine_code: textOrNull(f.engine_code),
      capacity_cc: numOrNull(f.capacity_cc),
      year_from: numOrNull(f.year_from),
      year_to_text: textOrNull(f.year_to_text),
      status: textOrNull(f.status),
      sources_count: start.sources_count,
      found_in: textOrNull(f.found_in),
      check_notes: textOrNull(f.check_notes),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-900/40 p-0 sm:items-center sm:p-6">
      <form onSubmit={submit} className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] bg-white p-6 shadow-xl sm:rounded-[24px]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold uppercase tracking-wide">{initial ? "Edit vehicle" : "Add vehicle"}</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="rounded-full p-2 hover:bg-brand-100"><X size={18} aria-hidden /></button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Make *</span><input className={input} value={f.make} onChange={set("make")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Model *</span><input className={input} value={f.model} onChange={set("model")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Engine size (L)</span><input className={input} inputMode="decimal" value={f.engine_size_l} onChange={set("engine_size_l")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Engine code</span><input className={input} value={f.engine_code} onChange={set("engine_code")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Engine capacity (cc)</span><input className={input} inputMode="numeric" value={f.capacity_cc} onChange={set("capacity_cc")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Year from</span><input className={input} inputMode="numeric" placeholder="e.g. 2008" value={f.year_from} onChange={set("year_from")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Year to</span><input className={input} placeholder="e.g. 2014 or Current" value={f.year_to_text} onChange={set("year_to_text")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Status</span><input className={input} value={f.status} onChange={set("status")} /></label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Found in</span><input className={input} value={f.found_in} onChange={set("found_in")} /></label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Check notes</span><textarea rows={3} className={input} value={f.check_notes} onChange={(e) => setF({ ...f, check_notes: e.target.value })} /></label>
        </div>
        {err && <p className="mt-4 text-sm font-medium text-red-700">{err}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {onDelete ? (
            <button type="button" onClick={onDelete} className="inline-flex items-center gap-2 rounded-xl border border-red-300 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-red-700 hover:bg-red-50"><Trash2 size={14} aria-hidden /> Delete</button>
          ) : <span />}
          <div className="flex gap-3">
            <button type="button" onClick={onCancel} className="rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide hover:bg-brand-100">Cancel</button>
            <button type="submit" className="rounded-xl bg-brand-900 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-brand-800">Save</button>
          </div>
        </div>
      </form>
    </div>
  );
}
