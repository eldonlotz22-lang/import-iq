"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus as PlusIcon, Trash2 as TrashIcon } from "lucide-react";
import { House, Pencil, Plus, Download, Trash2, X } from "lucide-react";
import * as XLSX from "xlsx";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Vehicle = {
  id: string;
  make: string;
  series: string | null;
  model: string;
  drivetrain: string | null;
  ride_height: string | null;
  engine_codes: string[];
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
  "id,make,series,model,engine_size_l,engine_code,engine_codes,capacity_cc,drivetrain,ride_height,year_from,year_to_text,status,sources_count,found_in,check_notes,source_file,source_sheet,source_row";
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
  make: "", series: null, model: "", drivetrain: null, ride_height: null, engine_codes: [], engine_size_l: null, engine_code: null, capacity_cc: null,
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
  const [series, setSeries] = useState("");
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
  const seriesList = useMemo(
    () => [...new Set(rows.filter((r) => r.make === make && r.series).map((r) => r.series as string))].sort(),
    [rows, make],
  );
  const models = useMemo(
    () => [...new Set(rows.filter((r) => r.make === make && (!series || r.series === series)).map((r) => r.model))].sort(),
    [rows, make, series],
  );
  const engines = useMemo(() => {
    const set = new Set(rows.filter((r) => r.make === make && (!series || r.series === series) && r.model === model).map(engineLabel));
    return [...set].sort();
  }, [rows, make, series, model]);

  const filtered = useMemo(() => {
    const y = year ? Number(year) : null;
    return rows.filter((r) =>
      (!make || r.make === make) &&
      (!series || r.series === series) &&
      (!model || r.model === model) &&
      (!engine || engineLabel(r) === engine) &&
      (y == null || yearMatches(r, y)),
    );
  }, [rows, make, series, model, engine, year]);

  function pickMake(v: string) { setMake(v); setSeries(""); setModel(""); setEngine(""); }
  function pickSeries(v: string) { setSeries(v); setModel(""); setEngine(""); }
  function pickModel(v: string) { setModel(v); setEngine(""); }

  function exportRows(list: Vehicle[], name: string) {
    const data = list.map((r) => ({
      Make: r.make,
      Series: r.series ?? "",
      Model: r.model,
      Drivetrain: r.drivetrain ?? "",
      "Ride height": r.ride_height ?? "",
      "Engine codes": r.engine_codes.join(", "),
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
      <header className="sticky top-0 z-20 border-b border-brand-800 bg-brand-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <span className="text-base font-bold tracking-wide"><img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-9 w-auto" /></span>
          <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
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

        <section className="grid gap-3 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5 sm:p-6">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Make</span>
            <select value={make} onChange={(e) => pickMake(e.target.value)} className={selectCls}>
              <option value="">All makes</option>
              {makes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Series</span>
            <select value={series} onChange={(e) => pickSeries(e.target.value)} disabled={!make} className={selectCls}>
              <option value="">All series</option>
              {seriesList.map((x) => <option key={x} value={x}>{x}</option>)}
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

        {(make || series || model || engine || year) && (
          <div className="-mt-2 flex justify-end">
            <button type="button" onClick={() => { setMake(""); setSeries(""); setModel(""); setEngine(""); setYear(""); }} className="text-xs font-semibold uppercase tracking-wide text-brand-700 hover:underline">Clear filters</button>
          </div>
        )}
        {filtered.length === 0 && !loading && (
          <section className="rounded-[20px] border border-line bg-white p-6 text-center text-sm text-muted shadow-sm">No vehicles match these choices.</section>
        )}
        {filtered.length > 1 && (
          <section className="rounded-[20px] border border-line bg-white p-6 text-center text-sm text-brand-800 shadow-sm">
            {filtered.length} vehicles match. Pick an engine or enter a year to narrow it to one vehicle.
          </section>
        )}
        {filtered.length === 1 && (
          <VehicleDetail vehicle={filtered[0]} onEdit={() => setEditing(filtered[0])} />
        )}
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
    series: start.series ?? "",
    model: start.model,
    drivetrain: start.drivetrain ?? "",
    ride_height: start.ride_height ?? "",
    engine_codes: start.engine_codes.join(", "),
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
      series: textOrNull(f.series),
      model: f.model.trim(),
      drivetrain: textOrNull(f.drivetrain),
      ride_height: textOrNull(f.ride_height),
      engine_codes: f.engine_codes.split(",").map((c) => c.trim()).filter(Boolean),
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
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Series</span><input className={input} placeholder="e.g. CX-3" value={f.series} onChange={set("series")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Model *</span><input className={input} placeholder="e.g. 1.5 Diesel" value={f.model} onChange={set("model")} /></label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Engine codes (comma separated)</span><input className={input} placeholder="e.g. S5RPTR, S5DPTS" value={f.engine_codes} onChange={set("engine_codes")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Drivetrain</span><input className={input} placeholder="e.g. FWD 4x2" value={f.drivetrain} onChange={set("drivetrain")} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Ride height</span><input className={input} placeholder="e.g. Standard" value={f.ride_height} onChange={set("ride_height")} /></label>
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

type Slot = { slot: string; label: string; hint?: string; noKit?: boolean };
type Section = { title: string; items: Slot[] };

const PART_SECTIONS: Section[] = [
  {
    title: "Brake master",
    items: [
      { slot: "brake_master_complete", label: "Complete" },
      { slot: "brake_master_major", label: "Major repair kit", hint: "Piston kit with spring and boot" },
      { slot: "brake_master_minor", label: "Minor repair kit", hint: "Seals only" },
    ],
  },
  {
    title: "Calipers",
    items: [
      { slot: "caliper_complete", label: "Complete caliper" },
      { slot: "caliper_major", label: "Major kit", hint: "Piston and accessories such as clamps and seal rings" },
      { slot: "caliper_minor", label: "Minor kit", hint: "Seals only" },
    ],
  },
  {
    title: "Wheel cylinders",
    items: [
      { slot: "wheel_cylinder_complete", label: "Complete" },
      { slot: "wheel_cylinder_minor", label: "Minor kit" },
    ],
  },
  {
    title: "Clutch master",
    items: [
      { slot: "clutch_master_complete", label: "Complete" },
      { slot: "clutch_master_major", label: "Major kit" },
      { slot: "clutch_master_minor", label: "Minor kit" },
    ],
  },
  {
    title: "Clutch slave",
    items: [
      { slot: "clutch_slave_major", label: "Major kit" },
      { slot: "clutch_slave_minor", label: "Minor kit" },
    ],
  },
  {
    title: "Concentric clutch slave",
    items: [{ slot: "concentric_clutch_slave", label: "No kit for this part", noKit: true }],
  },
  {
    title: "Accessories",
    items: [
      { slot: "accessory_spring_kit", label: "Spring kit" },
      { slot: "accessory_anti_rattle_clip", label: "Anti-rattle clips" },
      { slot: "accessory_adjuster", label: "Adjuster" },
      { slot: "accessory_brake_spring_kit", label: "Brake spring kit" },
    ],
  },
];

type VehiclePart = { id: string; slot: string; part_number: string; description: string | null };

// Picture coordinates use a 1000 x 721 canvas. Anchor = point on the car, marker = clickable bubble outside it.
const PICTURE_PARTS: { label: string; section: string; anchor: [number, number]; marker: [number, number] }[] = [
  { label: "Brake master", section: "sec-brake-master", anchor: [440, 410], marker: [330, 70] },
  { label: "Clutch master", section: "sec-clutch-master", anchor: [360, 440], marker: [60, 250] },
  { label: "Clutch slave", section: "sec-clutch-slave", anchor: [250, 560], marker: [60, 640] },
  { label: "Front wheel", section: "sec-calipers", anchor: [432, 600], marker: [300, 690] },
  { label: "Rear wheel", section: "sec-wheel-cylinders", anchor: [795, 390], marker: [930, 560] },
];

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.add("ring-4", "ring-brand-500");
  window.setTimeout(() => el.classList.remove("ring-4", "ring-brand-500"), 1600);
}

function VehiclePicture() {
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  return (
    <section className="rounded-[20px] border border-line bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-800">Vehicle picture</p>
        <p className="text-xs text-muted">Template car. Click a marker to jump to its parts.</p>
      </div>
      <div className="relative mx-auto w-full max-w-[600px] overflow-hidden rounded-2xl bg-brand-900" style={{ aspectRatio: "1000 / 721" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/vehicle/car-clean.jpg" alt="Template car" className="absolute inset-0 h-full w-full object-cover" />
        <svg viewBox="0 0 1000 721" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {PICTURE_PARTS.map((p) => (
            <g key={p.section}>
              <line x1={p.anchor[0]} y1={p.anchor[1]} x2={p.marker[0]} y2={p.marker[1]} stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx={p.anchor[0]} cy={p.anchor[1]} r="6" fill="white" />
            </g>
          ))}
        </svg>
        {PICTURE_PARTS.map((p) => (
          <button
            key={p.section}
            type="button"
            onClick={() => jumpTo(p.section)}
            aria-label={`${p.label}: show parts`}
            style={{ left: pct(p.marker[0], 1000), top: pct(p.marker[1], 721) }}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 transition duration-200 active:scale-95"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-white/60 transition duration-200 group-hover:scale-110">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
            </span>
            <span className="whitespace-nowrap rounded-md bg-brand-900/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{p.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function VehicleDetail({ vehicle, onEdit }: { vehicle: Vehicle; onEdit: () => void }) {
  const years = `${vehicle.year_from ?? "-"} to ${vehicle.year_to_text ?? "-"}`;
  const facts: [string, string][] = [
    ["Make", vehicle.make],
    ["Series", vehicle.series ?? "-"],
    ["Model", vehicle.model],
    ["Years", years],
    ["Engine", engineLabel(vehicle)],
    ["Engine codes", vehicle.engine_codes.length ? vehicle.engine_codes.join(", ") : "-"],
    ["Drivetrain", vehicle.drivetrain ?? "-"],
    ["Ride height", vehicle.ride_height ?? "-"],
    ["Status", vehicle.status ?? "-"],
  ];
  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Selected vehicle</p>
            <h2 className="text-xl font-bold uppercase tracking-wide text-brand-900">{vehicle.make} {vehicle.model}</h2>
          </div>
          <button type="button" onClick={onEdit} className="inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100"><Pencil size={14} aria-hidden /> Edit vehicle</button>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-800">Vehicle</p>
            <dl className="grid grid-cols-2 gap-3">
              {facts.slice(0, 4).map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-brand-50 px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt>
                  <dd className="mt-0.5 font-semibold text-brand-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-800">Engine and fitment</p>
            <dl className="grid grid-cols-2 gap-3">
              {facts.slice(4).map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-brand-50 px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt>
                  <dd className="mt-0.5 font-semibold text-brand-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {(vehicle.check_notes || vehicle.found_in) && (
          <p className="mt-4 text-sm text-muted">{vehicle.check_notes ?? ""}{vehicle.found_in ? ` Found in: ${vehicle.found_in}` : ""}</p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <VehiclePicture />
        </div>
        <VehicleParts vehicleId={vehicle.id} />
      </div>
    </div>
  );
}

function VehicleParts({ vehicleId }: { vehicleId: string }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [parts, setParts] = useState<(VehiclePart & { vehicle_id: string })[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let active = true;
    supabase
      .from("vehicle_parts")
      .select("id,slot,part_number,description,vehicle_id")
      .eq("vehicle_id", vehicleId)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setMsg(`Could not load parts: ${error.message}`);
        else setParts((data ?? []) as (VehiclePart & { vehicle_id: string })[]);
      });
    return () => { active = false; };
  }, [supabase, vehicleId]);

  async function addPart(slot: string, partNumber: string, description: string) {
    const { data, error } = await supabase
      .from("vehicle_parts")
      .insert({ vehicle_id: vehicleId, slot, part_number: partNumber.trim(), description: description.trim() || null })
      .select("id,slot,part_number,description,vehicle_id")
      .single();
    if (error) { setMsg(`Not added: ${error.message}`); return false; }
    setParts((prev) => [...prev, data as VehiclePart & { vehicle_id: string }]);
    setMsg("Part added.");
    return true;
  }

  async function removePart(id: string) {
    const { error } = await supabase.from("vehicle_parts").delete().eq("id", id);
    if (error) { setMsg(`Not removed: ${error.message}`); return; }
    setParts((prev) => prev.filter((p) => p.id !== id));
    setMsg("Part removed.");
  }

  return (
    <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
      <h3 className="text-sm font-bold uppercase tracking-wide text-brand-800">Parts for this vehicle</h3>
      {msg && <p className="mt-2 text-sm font-medium text-brand-800">{msg}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {PART_SECTIONS.map((sec) => (
          <div key={sec.title} id={`sec-${sec.title.toLowerCase().replace(/\s+/g, "-")}`} className="rounded-2xl border border-line p-4 transition duration-300">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-900">{sec.title}</p>
            <div className="mt-3 flex flex-col gap-3">
              {sec.items.map((item) => (
                <SlotRow
                  key={item.slot}
                  item={item}
                  rows={parts.filter((p) => p.slot === item.slot)}
                  onAdd={addPart}
                  onRemove={removePart}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SlotRow({
  item,
  rows,
  onAdd,
  onRemove,
}: {
  item: Slot;
  rows: VehiclePart[];
  onAdd: (slot: string, partNumber: string, description: string) => Promise<boolean>;
  onRemove: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pn, setPn] = useState("");
  const [desc, setDesc] = useState("");
  const input = "rounded-xl border border-line bg-brand-50 px-3 py-2 text-sm text-brand-900 focus:border-brand-500 focus:outline-none";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pn.trim()) return;
    const ok = await onAdd(item.slot, pn, desc);
    if (ok) { setPn(""); setDesc(""); setOpen(false); }
  }

  return (
    <div>
      <p className="text-sm font-semibold text-brand-900">{item.label}</p>
      {item.hint && <p className="text-xs text-muted">{item.hint}</p>}
      {item.noKit ? (
        <p className="mt-1 text-xs font-medium text-muted">No kit is available for this part.</p>
      ) : (
        <>
          {rows.length === 0 && !open && <p className="mt-1 text-xs text-muted">Not linked yet</p>}
          {rows.map((r) => (
            <div key={r.id} className="mt-1 flex items-start justify-between gap-2 rounded-xl bg-brand-50 px-3 py-2">
              <div>
                <p className="text-sm font-bold text-brand-900">{r.part_number}</p>
                {r.description && <p className="text-xs text-muted">{r.description}</p>}
              </div>
              <button type="button" aria-label={`Remove ${r.part_number}`} onClick={() => onRemove(r.id)} className="rounded-full p-1.5 text-red-700 hover:bg-red-50"><TrashIcon size={14} aria-hidden /></button>
            </div>
          ))}
          {open ? (
            <form onSubmit={submit} className="mt-2 flex flex-col gap-2">
              <input className={input} placeholder="Part number" value={pn} onChange={(e) => setPn(e.target.value)} autoFocus />
              <input className={input} placeholder="Description (optional)" value={desc} onChange={(e) => setDesc(e.target.value)} />
              <div className="flex gap-2">
                <button type="submit" className="rounded-xl bg-brand-900 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white">Add</button>
                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-brand-700 px-3 py-2 text-xs font-semibold uppercase tracking-wide">Cancel</button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => setOpen(true)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-brand-700 hover:underline"><PlusIcon size={14} aria-hidden /> Add part</button>
          )}
        </>
      )}
    </div>
  );
}
