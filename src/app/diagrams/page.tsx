"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, House, Plus, Trash2, Upload, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Folder = { id: string; name: string };
type Row = { id: string; title: string; file_path: string; folder_id: string | null };
type Item = { row: Row; url: string };

const PER_PAGE = 16; // 4 x 4
const UNFILED = "unfiled"; // virtual folder for diagrams not in any folder

export default function DiagramsPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [urls, setUrls] = useState<Map<string, string>>(new Map());
  const [current, setCurrent] = useState<string | null>(null); // null = folder list
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<Item | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const [f, d] = await Promise.all([
      supabase.from("diagram_folders").select("id,name").order("name"),
      supabase.from("diagrams").select("id,title,file_path,folder_id").order("created_at", { ascending: false }),
    ]);
    const err = f.error ?? d.error;
    if (err) { setMessage(`Could not load: ${err.message}`); return; }
    const list = (d.data ?? []) as Row[];
    setFolders((f.data ?? []) as Folder[]);
    setRows(list);
    if (list.length === 0) { setUrls(new Map()); return; }
    const { data: signed } = await supabase.storage.from("diagrams").createSignedUrls(list.map((r) => r.file_path), 3600);
    setUrls(new Map((signed ?? []).map((s) => [s.path ?? "", s.signedUrl ?? ""])));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const unfiledCount = rows.filter((r) => r.folder_id === null).length;
  const countIn = (id: string) => (id === UNFILED ? unfiledCount : rows.filter((r) => r.folder_id === id).length);
  const list = current ? rows.filter((r) => (current === UNFILED ? r.folder_id === null : r.folder_id === current)) : [];
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const pg = Math.min(page, pages - 1);
  const shown = list.slice(pg * PER_PAGE, pg * PER_PAGE + PER_PAGE);
  const currentName = current === UNFILED ? "UNFILED" : folders.find((f) => f.id === current)?.name ?? "";

  function toItem(row: Row): Item {
    return { row, url: urls.get(row.file_path) ?? "" };
  }

  function openFolder(id: string) {
    setCurrent(id);
    setPage(0);
    setMenuFor(null);
    setMessage("");
  }

  async function addFolder() {
    const name = window.prompt("Folder name")?.trim();
    if (!name) return;
    const { error } = await supabase.from("diagram_folders").insert({ name });
    if (error) { setMessage(`Folder not created: ${error.message}`); return; }
    setMessage(`Folder "${name}" created.`);
    await load();
  }

  async function renameFolder(f: Folder) {
    setMenuFor(null);
    const name = window.prompt("New folder name", f.name)?.trim();
    if (!name || name === f.name) return;
    const { error } = await supabase.from("diagram_folders").update({ name }).eq("id", f.id);
    if (error) { setMessage(`Not renamed: ${error.message}`); return; }
    setMessage(`Renamed to "${name}".`);
    await load();
  }

  async function deleteFolder(f: Folder) {
    setMenuFor(null);
    const n = countIn(f.id);
    const text = n > 0
      ? `Delete the folder "${f.name}"? Its ${n} diagram(s) are kept and moved to UNFILED.`
      : `Delete the empty folder "${f.name}"?`;
    if (!window.confirm(text)) return;
    const { error } = await supabase.from("diagram_folders").delete().eq("id", f.id);
    if (error) { setMessage(`Not deleted: ${error.message}`); return; }
    if (current === f.id) setCurrent(null);
    setMessage(`Folder "${f.name}" deleted.`);
    await load();
  }

  async function upload(files: FileList | null) {
    if (!files || files.length === 0 || current === null) return;
    setBusy(true);
    setMessage("");
    const folderId = current === UNFILED ? null : current;
    let done = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) { setMessage(`Skipped ${file.name}: images only (PNG, JPG, WEBP, SVG).`); continue; }
      const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`;
      const { error: upErr } = await supabase.storage.from("diagrams").upload(path, file, { contentType: file.type });
      if (upErr) { setMessage(`Upload failed for ${file.name}: ${upErr.message}`); continue; }
      const title = file.name.replace(/\.[^.]+$/, "");
      const { error: dbErr } = await supabase.from("diagrams").insert({ title, file_path: path, folder_id: folderId });
      if (dbErr) { setMessage(`Saved file but not the record for ${file.name}: ${dbErr.message}`); continue; }
      done++;
    }
    if (done) setMessage(`${done} diagram(s) uploaded.`);
    await load();
    setBusy(false);
  }

  async function removeDiagram(item: Item) {
    if (!window.confirm(`Delete "${item.row.title}"? This cannot be undone.`)) return;
    const { error: sErr } = await supabase.storage.from("diagrams").remove([item.row.file_path]);
    if (sErr) { setMessage(`Not deleted: ${sErr.message}`); return; }
    const { error: dErr } = await supabase.from("diagrams").delete().eq("id", item.row.id);
    if (dErr) { setMessage(`Not deleted: ${dErr.message}`); return; }
    setOpen(null);
    setMessage("Diagram deleted.");
    await load();
  }

  const btn = "inline-flex items-center gap-2 rounded-xl border border-brand-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 hover:bg-brand-100 active:scale-[0.98]";
  const tile = "relative flex aspect-[4/3] w-full flex-col justify-end rounded-2xl bg-brand-800 p-4 text-left text-white shadow-sm transition duration-200 hover:bg-brand-700 active:scale-[0.98]";

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-brand-800 bg-brand-900 px-4 py-3 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-12 w-auto sm:h-14" />
        <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Diagrams</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">{current === null ? "Folders" : currentName}</h1>
          {message && <p className="mt-2 text-sm font-medium text-brand-100">{message}</p>}
        </section>

        {current === null ? (
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {folders.map((f) => (
              <div key={f.id} className="relative">
                <button type="button" onClick={() => openFolder(f.id)} className={tile}>
                  <span aria-hidden className="absolute -top-2 left-3 h-4 w-14 rounded-t-lg bg-brand-800" />
                  <span className="truncate text-sm font-bold uppercase tracking-wide">{f.name}</span>
                  <span className="text-xs text-brand-100">{countIn(f.id)} diagram(s)</span>
                </button>
                <button
                  type="button"
                  aria-label={`Options for ${f.name}`}
                  onClick={(e) => { e.stopPropagation(); setMenuFor(menuFor === f.id ? null : f.id); }}
                  className="absolute right-2 top-2 rounded-full p-1.5 text-white hover:bg-white/15"
                >
                  <span className="flex flex-col items-center gap-[3px]" aria-hidden>
                    <span className="h-1 w-1 rounded-full bg-white" />
                    <span className="h-1 w-1 rounded-full bg-white" />
                    <span className="h-1 w-1 rounded-full bg-white" />
                  </span>
                </button>
                {menuFor === f.id && (
                  <div className="absolute right-2 top-10 z-30 w-36 overflow-hidden rounded-xl border border-line bg-white text-sm shadow-lg">
                    <button type="button" onClick={() => renameFolder(f)} className="block w-full px-4 py-2.5 text-left font-medium hover:bg-brand-100">Rename</button>
                    <button type="button" onClick={() => deleteFolder(f)} className="block w-full px-4 py-2.5 text-left font-medium text-red-700 hover:bg-red-50">Delete</button>
                  </div>
                )}
              </div>
            ))}

            {unfiledCount > 0 && (
              <button type="button" onClick={() => openFolder(UNFILED)} className={tile}>
                <span aria-hidden className="absolute -top-2 left-3 h-4 w-14 rounded-t-lg bg-brand-800" />
                <span className="truncate text-sm font-bold uppercase tracking-wide">Unfiled</span>
                <span className="text-xs text-brand-100">{unfiledCount} diagram(s)</span>
              </button>
            )}

            <button type="button" onClick={addFolder} className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-brand-800 bg-white text-brand-800 shadow-sm transition duration-200 hover:bg-brand-100 active:scale-[0.98]">
              <Plus size={32} strokeWidth={2.2} aria-hidden />
              <span className="text-sm font-bold uppercase tracking-wide">Add folder</span>
            </button>
          </section>
        ) : (
          <>
            <button type="button" onClick={() => setCurrent(null)} className={`${btn} self-start`}><ArrowLeft size={14} aria-hidden /> All folders</button>
            {list.length === 0 ? (
              <section className="rounded-[20px] border border-line bg-white p-8 text-center text-sm text-muted shadow-sm">No diagrams in this folder yet. Upload images at the bottom of the page.</section>
            ) : (
              <section className="rounded-[20px] border border-line bg-white p-4 shadow-sm sm:p-5">
                <div className="grid grid-cols-4 gap-3">
                  {shown.map((r) => {
                    const it = toItem(r);
                    return (
                      <button key={r.id} type="button" onClick={() => setOpen(it)} className="group flex flex-col gap-1.5 text-left">
                        <span className="aspect-square w-full overflow-hidden rounded-xl bg-brand-100 ring-1 ring-line transition duration-200 group-hover:ring-brand-500">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {it.url && <img src={it.url} alt={r.title} className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />}
                        </span>
                        <span className="truncate text-[11px] font-semibold text-brand-800">{r.title}</span>
                      </button>
                    );
                  })}
                </div>
                {pages > 1 && (
                  <div className="mt-5 flex items-center justify-between">
                    <button type="button" onClick={() => setPage(Math.max(0, pg - 1))} disabled={pg === 0} className={`${btn} disabled:opacity-40`}><ChevronLeft size={14} aria-hidden /> Prev</button>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">Page {pg + 1} of {pages}</p>
                    <button type="button" onClick={() => setPage(Math.min(pages - 1, pg + 1))} disabled={pg >= pages - 1} className={`${btn} disabled:opacity-40`}>Next <ChevronRight size={14} aria-hidden /></button>
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {/* Upload sits at the bottom. Uploads go into the folder that is open. */}
        <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            {current === null ? "Open a folder to upload images into it." : `Images will be added to ${currentName}.`}
          </p>
          <label className={`inline-flex items-center justify-center gap-2 rounded-xl bg-brand-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 ${current === null || busy ? "pointer-events-none opacity-50" : "cursor-pointer"}`}>
            <Upload size={16} aria-hidden /> {busy ? "Uploading..." : "Upload images"}
            <input type="file" accept="image/*" multiple disabled={current === null} className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          </label>
        </section>
      </main>

      {menuFor && <div className="fixed inset-0 z-10" onClick={() => setMenuFor(null)} aria-hidden />}

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-brand-900/95 p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 pb-3 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="truncate text-sm font-bold uppercase tracking-wide">{open.row.title}</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => removeDiagram(open)} className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-3 py-2 text-xs font-semibold uppercase tracking-wide hover:bg-white/10"><Trash2 size={14} aria-hidden /> Delete</button>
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
