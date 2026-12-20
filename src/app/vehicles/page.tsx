"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus as PlusIcon, Trash2 as TrashIcon } from "lucide-react";
import { House, Pencil, Plus, Trash2, X, Copy, Check } from "lucide-react";
import { copyText, copyPartBlock } from "@/lib/copy";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { PartPopup } from "@/components/PartPopup";

const NO_PART_ID = "00000000-0000-0000-0000-000000000000"; // used when a vehicle part has no parts-table row yet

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
  const [applied, setApplied] = useState({ make: "", series: "", model: "", engine: "", year: "" });
  const [editing, setEditing] = useState<Vehicle | "new" | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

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
    const y = applied.year ? Number(applied.year) : null;
    return rows.filter((r) =>
      (!applied.make || r.make === applied.make) &&
      (!applied.series || r.series === applied.series) &&
      (!applied.model || r.model === applied.model) &&
      (!applied.engine || engineLabel(r) === applied.engine) &&
      (y == null || yearMatches(r, y)),
    );
  }, [rows, applied]);

  const chosen = filtered.length === 1 ? filtered[0] : filtered.find((v) => v.id === picked) ?? null;

  // Years that the vehicles in the current selection cover, newest first.
  const [thisYear, setThisYear] = useState(0);
  useEffect(() => { setThisYear(new Date().getFullYear()); }, []);
  const yearOptions = useMemo(() => {
    const set = new Set<number>();
    rows
      .filter((r) =>
        (!make || r.make === make) &&
        (!series || r.series === series) &&
        (!model || r.model === model) &&
        (!engine || engineLabel(r) === engine),
      )
      .forEach((r) => {
        const from = r.year_from;
        if (from == null) return;
        const to = r.year_to_text && /^\d{4}$/.test(r.year_to_text.trim()) ? Number(r.year_to_text) : thisYear || from;
        for (let y = from; y <= to; y++) set.add(y);
      });
    return [...set].sort((a, b) => b - a);
  }, [rows, make, series, model, engine, thisYear]);

  useEffect(() => {
    if (year && !yearOptions.includes(Number(year))) setYear("");
  }, [yearOptions, year]);

  function search() {
    setPicked(null);
    setApplied({ make, series, model, engine, year });
  }

  function clearFilters() {
    setPicked(null);
    setMake(""); setSeries(""); setModel(""); setEngine(""); setYear("");
    setApplied({ make: "", series: "", model: "", engine: "", year: "" });
  }

  function pickMake(v: string) { setMake(v); setSeries(""); setModel(""); setEngine(""); }
  function pickSeries(v: string) { setSeries(v); setModel(""); setEngine(""); }
  function pickModel(v: string) { setModel(v); setEngine(""); }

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
          <span className="text-base font-bold tracking-wide"><img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-12 w-auto sm:h-14" /></span>
          <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Phase 1</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Vehicles</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Pick make, model, engine and year to see the matching vehicle.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-900 transition duration-200 hover:bg-brand-100 active:scale-[0.98]"><Plus size={16} aria-hidden /> Add vehicle</button>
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
            <select value={year} onChange={(e) => setYear(e.target.value)} disabled={yearOptions.length === 0} className={selectCls}>
              <option value="">Any year</option>
              {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        </section>

        <div className="-mt-2 flex justify-end gap-3">
          {(make || series || model || engine || year) && (
            <button type="button" onClick={clearFilters} className="text-xs font-semibold uppercase tracking-wide text-brand-700 hover:underline">Clear filters</button>
          )}
          <button type="button" onClick={search} className="rounded-xl bg-brand-900 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 active:scale-[0.97]">Search</button>
        </div>

        {chosen ? (
          <>
            {filtered.length > 1 && (
              <button type="button" onClick={() => setPicked(null)} className="self-start text-xs font-semibold uppercase tracking-wide text-brand-700 hover:underline">Back to options</button>
            )}
            <VehicleDetail vehicle={chosen} onEdit={() => setEditing(chosen)} />
          </>
        ) : filtered.length > 1 && (
          <section className="overflow-x-auto rounded-[20px] border border-line bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2">Make</th>
                  <th className="px-4 py-2">Series</th>
                  <th className="px-4 py-2">Model</th>
                  <th className="px-4 py-2">Engine</th>
                  <th className="px-4 py-2">Years</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} onClick={() => setPicked(v.id)} className="cursor-pointer border-t border-line transition duration-200 hover:bg-brand-100">
                    <td className="px-4 py-2 font-medium text-brand-900">{v.make}</td>
                    <td className="px-4 py-2 text-muted">{v.series || "-"}</td>
                    <td className="px-4 py-2 font-medium text-brand-900">{v.model}</td>
                    <td className="px-4 py-2 text-muted">{engineLabel(v)}</td>
                    <td className="px-4 py-2 text-muted">{v.year_from ?? "-"} to {v.year_to_text ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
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
      { slot: "concentric_clutch_slave", label: "Concentric: no kit for this part", noKit: true },
    ],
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
          <div className="flex gap-2">
          <CopyVehicleButton vehicle={vehicle} />
          <button type="button" onClick={onEdit} className="inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100"><Pencil size={14} aria-hidden /> Edit vehicle</button>
          </div>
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

      <VehicleParts vehicleId={vehicle.id} vehicleLabel={vehicleLine(vehicle)} />
    </div>
  );
}

function VehicleParts({ vehicleId, vehicleLabel }: { vehicleId: string; vehicleLabel: string }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [parts, setParts] = useState<(VehiclePart & { vehicle_id: string })[]>([]);
  const [msg, setMsg] = useState("");
  const [popup, setPopup] = useState<{ partId: string; partNumber: string; description: string | null } | null>(null);

  async function openPart(r: VehiclePart) {
    const { data } = await supabase.from("parts").select("id").eq("part_number", r.part_number).maybeSingle();
    setPopup({ partId: (data?.id as string | undefined) ?? NO_PART_ID, partNumber: r.part_number, description: r.description });
  }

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
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {PART_SECTIONS.map((sec) => (
          <div key={sec.title} id={`sec-${sec.title.toLowerCase().replace(/\s+/g, "-")}`} className="rounded-2xl border border-line p-4 transition duration-300">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-900">{sec.title}</p>
            <div className="mt-3 flex flex-col gap-3">
              {sec.items.map((item) => (
                <SlotRow
                  key={item.slot}
                  item={item}
                  vehicleLabel={vehicleLabel}
                  rows={parts.filter((p) => p.slot === item.slot)}
                  onAdd={addPart}
                  onRemove={removePart}
                  onOpen={openPart}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {popup && <PartPopup partId={popup.partId} partNumber={popup.partNumber} description={popup.description} onClose={() => setPopup(null)} />}
    </section>
  );
}

function SlotRow({
  item,
  rows,
  vehicleLabel,
  onAdd,
  onRemove,
  onOpen,
}: {
  item: Slot;
  rows: VehiclePart[];
  vehicleLabel: string;
  onAdd: (slot: string, partNumber: string, description: string) => Promise<boolean>;
  onRemove: (id: string) => void;
  onOpen: (r: VehiclePart) => void;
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
                <button type="button" onClick={() => onOpen(r)} className="text-left text-sm font-bold text-brand-900 underline-offset-2 hover:underline">{r.part_number}</button>
                {r.description && <p className="text-xs text-muted">{r.description}</p>}
              </div>
              <div className="flex shrink-0 gap-1">
                <CopyPartButton part={r} slotLabel={item.label} vehicleLabel={vehicleLabel} />
                <button type="button" aria-label={`Remove ${r.part_number}`} onClick={() => onRemove(r.id)} className="rounded-full p-1.5 text-red-700 hover:bg-red-50"><TrashIcon size={14} aria-hidden /></button>
              </div>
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

function vehicleLine(v: Vehicle) {
  return [v.make, v.series, v.model, engineLabel(v), v.year_from ? `${v.year_from}-${v.year_to_text ?? ""}` : ""]
    .filter(Boolean)
    .join(" | ");
}

function useCopied() {
  const [copied, setCopied] = useState("");
  function flash(message: string) {
    setCopied(message);
    window.setTimeout(() => setCopied(""), 2000);
  }
  return { copied, flash };
}

function CopyVehicleButton({ vehicle }: { vehicle: Vehicle }) {
  const { copied, flash } = useCopied();
  async function copy() {
    const lines = [
      `Make: ${vehicle.make}`,
      `Series: ${vehicle.series ?? "-"}`,
      `Model: ${vehicle.model}`,
      `Years: ${vehicle.year_from ?? "-"} to ${vehicle.year_to_text ?? "-"}`,
      `Engine: ${engineLabel(vehicle)}`,
      `Engine codes: ${vehicle.engine_codes.length ? vehicle.engine_codes.join(", ") : "-"}`,
      `Drivetrain: ${vehicle.drivetrain ?? "-"}`,
      `Ride height: ${vehicle.ride_height ?? "-"}`,
    ];
    flash((await copyText(lines.join("\n"))) ? "Vehicle copied" : "Could not copy");
  }
  return (
    <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100">
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      {copied || "Copy vehicle"}
    </button>
  );
}

function CopyPartButton({ part, slotLabel, vehicleLabel }: { part: VehiclePart; slotLabel: string; vehicleLabel: string }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const { copied, flash } = useCopied();
  async function copy() {
    const text = [
      `Part number: ${part.part_number}`,
      part.description ? `Description: ${part.description}` : "",
      `Type: ${slotLabel}`,
      `Vehicle: ${vehicleLabel}`,
    ].filter(Boolean).join("\n");
    const { data } = await supabase
      .from("catalogue_parts")
      .select("image_url")
      .eq("part_number", part.part_number)
      .limit(1)
      .maybeSingle();
    const raw = (data as { image_url: string | null } | null)?.image_url ?? null;
    const imageUrl = raw ? (raw.startsWith("http") ? raw : "https://www.capeparts.com" + raw) : null;
    const result = await copyPartBlock(text, imageUrl);
    flash(
      result === "image" ? "Copied with picture" :
      result === "text" ? (imageUrl ? "Copied text (picture blocked)" : "Copied") :
      "Could not copy",
    );
  }
  return (
    <button type="button" onClick={copy} aria-label={`Copy ${part.part_number}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700 transition duration-200 hover:bg-brand-100">
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      <span className="hidden sm:inline">{copied ? "" : "Copy"}</span>
    </button>
  );
}
