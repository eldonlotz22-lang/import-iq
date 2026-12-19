"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { House, Trash2, Upload, X, ChevronLeft, ChevronRight } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Row = { id: string; title: string; file_path: string };
type Item = { row: Row; url: string };

const PER_PAGE = 16; // 4 x 4

export default function DiagramsPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const { data, error } = await supabase.from("diagrams").select("id,title,file_path").order("created_at", { ascending: false });
    if (error) { setMessage(`Could not load diagrams: ${error.message}`); return; }
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) { setItems([]); return; }
    const { data: signed } = await supabase.storage.from("diagrams").createSignedUrls(rows.map((r) => r.file_path), 3600);
    const urlFor = new Map((signed ?? []).map((s) => [s.path ?? "", s.signedUrl]));
    setItems(rows.map((row) => ({ row, url: urlFor.get(row.file_path) ?? "" })));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setMessage("");
    let done = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) { setMessage(`Skipped ${file.name}: images only (PNG, JPG, WEBP, SVG).`); continue; }
      const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`;
      const { error: upErr } = await supabase.storage.from("diagrams").upload(path, file, { contentType: file.type });
      if (upErr) { setMessage(`Upload failed for ${file.name}: ${upErr.message}`); continue; }
      const title = file.name.replace(/\.[^.]+$/, "");
      const { error: dbErr } = await supabase.from("diagrams").insert({ title, file_path: path });
      if (dbErr) { setMessage(`Saved file but not the record for ${file.name}: ${dbErr.message}`); continue; }
      done++;
    }
    if (done) setMessage(`${done} diagram(s) uploaded.`);
    await load();
    setBusy(false);
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete "${item.row.title}"? This cannot be undone.`)) return;
    const { error: sErr } = await supabase.storage.from("diagrams").remove([item.row.file_path]);
    if (sErr) { setMessage(`Not deleted: ${sErr.message}`); return; }
    const { error: dErr } = await supabase.from("diagrams").delete().eq("id", item.row.id);
    if (dErr) { setMessage(`Not deleted: ${dErr.message}`); return; }
    setOpen(null);
    setMessage("Diagram deleted.");
    await load();
  }

  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const current = Math.min(page, pages - 1);
  const shown = items.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE);
  const btn = "inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100 active:scale-[0.98]";

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-brand-800 bg-brand-900 px-4 py-3 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-9 w-auto" />
        <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Diagrams</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Your diagrams</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">Upload images. Click any thumbnail to see it full size.</p>
          <label className={`mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-900 transition duration-200 hover:bg-brand-100 ${busy ? "pointer-events-none opacity-60" : ""}`}>
            <Upload size={16} aria-hidden /> {busy ? "Uploading..." : "Upload images"}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          </label>
          {message && <p className="mt-3 text-sm font-medium text-brand-100">{message}</p>}
        </section>

        {items.length === 0 ? (
          <section className="rounded-[20px] border border-line bg-white p-8 text-center text-sm text-muted shadow-sm">No diagrams yet. Upload some images to start.</section>
        ) : (
          <section className="rounded-[20px] border border-line bg-white p-4 shadow-sm sm:p-5">
            <div className="grid grid-cols-4 gap-3">
              {shown.map((it) => (
                <button key={it.row.id} type="button" onClick={() => setOpen(it)} className="group flex flex-col gap-1.5 text-left">
                  <span className="aspect-square w-full overflow-hidden rounded-xl bg-brand-100 ring-1 ring-line transition duration-200 group-hover:ring-brand-500">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {it.url && <img src={it.url} alt={it.row.title} className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />}
                  </span>
                  <span className="truncate text-[11px] font-semibold text-brand-800">{it.row.title}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between">
              <button type="button" onClick={() => setPage(Math.max(0, current - 1))} disabled={current === 0} className={`${btn} disabled:opacity-40`}><ChevronLeft size={14} aria-hidden /> Prev</button>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Page {current + 1} of {pages}</p>
              <button type="button" onClick={() => setPage(Math.min(pages - 1, current + 1))} disabled={current >= pages - 1} className={`${btn} disabled:opacity-40`}>Next <ChevronRight size={14} aria-hidden /></button>
            </div>
          </section>
        )}
      </main>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-brand-900/95 p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 pb-3 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="truncate text-sm font-bold uppercase tracking-wide">{open.row.title}</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => remove(open)} className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-3 py-2 text-xs font-semibold uppercase tracking-wide hover:bg-white/10"><Trash2 size={14} aria-hidden /> Delete</button>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="rounded-full p-2 hover:bg-white/10"><X size={20} aria-hidden /></button>
            </div>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.url} alt={open.row.title} className="max-h-full max-w-full rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
