"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { House, Plus, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { PartPopup } from "@/components/PartPopup";

type Company = { id: string; name: string };
type Part = { id: string; part_number: string; description: string | null; category: string | null; is_example: boolean };
type Ref = { id: string; part_id: string; company_id: string; reference: string; source: string | null; verified: boolean };

const input = "w-full rounded-[10px] border border-[#B9CCE0] bg-brand-50 px-3 py-2 text-sm text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-300";

export default function PartsPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [refs, setRefs] = useState<Ref[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [popupOpen, setPopupOpen] = useState(false);
  const [newPart, setNewPart] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    (async () => {
      const [c, p, r] = await Promise.all([
        supabase.from("companies").select("id,name").order("name"),
        supabase.from("parts").select("id,part_number,description,category,is_example").order("part_number"),
        supabase.from("cross_references").select("id,part_id,company_id,reference,source,verified").order("reference"),
      ]);
      if (c.error || p.error || r.error) setStatus("Could not load data. Check you are signed in.");
      setCompanies((c.data as Company[]) ?? []);
      setParts((p.data as Part[]) ?? []);
      setRefs((r.data as Ref[]) ?? []);
      setSelected(((p.data as Part[]) ?? [])[0]?.id ?? "");
    })();
  }, [supabase]);

  const part = parts.find((p) => p.id === selected);
  const partRefs = refs.filter((r) => r.part_id === selected);
  const companyName = (id: string) => companies.find((c) => c.id === id)?.name ?? "Unknown company";

  async function savePart(patch: Partial<Part>) {
    if (!part) return;
    setParts(parts.map((p) => (p.id === part.id ? { ...p, ...patch } : p)));
    const { error } = await supabase.from("parts").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", part.id);
    setStatus(error ? "Not saved: " + error.message : "Saved");
  }

  async function saveRef(id: string, patch: Partial<Ref>) {
    setRefs(refs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    const { error } = await supabase.from("cross_references").update(patch).eq("id", id);
    setStatus(error ? "Not saved: " + error.message : "Saved");
  }

  async function addRef() {
    if (!part || companies.length === 0) return setStatus("Add a company first.");
    const { data, error } = await supabase
      .from("cross_references")
      .insert({ part_id: part.id, company_id: companies[0].id, reference: "", source: "", verified: false })
      .select("id,part_id,company_id,reference,source,verified")
      .single();
    if (error) return setStatus("Not saved: " + error.message);
    setRefs([...refs, data as Ref]);
    setStatus("Row added");
  }

  async function deleteRef(id: string) {
    const { error } = await supabase.from("cross_references").delete().eq("id", id);
    if (error) return setStatus("Not deleted: " + error.message);
    setRefs(refs.filter((r) => r.id !== id));
    setStatus("Row removed");
  }

  async function addCompany() {
    const name = newCompany.trim().toUpperCase();
    if (!name) return;
    const { data, error } = await supabase.from("companies").insert({ name }).select("id,name").single();
    if (error) return setStatus("Not saved: " + error.message);
    setCompanies([...companies, data as Company].sort((a, b) => a.name.localeCompare(b.name)));
    setNewCompany("");
    setStatus("Company added");
  }

  async function addPart() {
    const number = newPart.trim().toUpperCase();
    if (!number) return;
    const { data, error } = await supabase.from("parts").insert({ part_number: number }).select("id,part_number,description,category,is_example").single();
    if (error) return setStatus("Not saved: " + error.message);
    setParts([...parts, data as Part].sort((a, b) => a.part_number.localeCompare(b.part_number)));
    setSelected((data as Part).id);
    setNewPart("");
    setStatus("Part added");
  }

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
          <h1 className="text-2xl font-bold uppercase tracking-wide">Parts &amp; Cross-References</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">Each main part number has its own cross-reference rows. Only the companies that make a part need a row for it.</p>
        </section>

        <section className="grid gap-4 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-brand-800" htmlFor="part">Main part number</label>
            <select id="part" value={selected} onChange={(e) => { setSelected(e.target.value); setPopupOpen(true); }} className={input}>
              {parts.map((p) => (
                <option key={p.id} value={p.id}>{p.part_number}{p.is_example ? " (example)" : ""}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <input value={newPart} onChange={(e) => setNewPart(e.target.value)} placeholder="New part number" className={input} />
              <button type="button" onClick={addPart} className="shrink-0 rounded-[10px] bg-brand-900 px-4 text-xs font-bold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800">Add</button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-brand-800" htmlFor="newco">Companies</label>
            <div className="flex gap-2">
              <input id="newco" value={newCompany} onChange={(e) => setNewCompany(e.target.value)} placeholder="New company name" className={input} />
              <button type="button" onClick={addCompany} className="shrink-0 rounded-[10px] bg-brand-900 px-4 text-xs font-bold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800">Add</button>
            </div>
            <p className="text-xs text-muted">{companies.map((c) => c.name).join(", ") || "No companies yet"}</p>
          </div>
        </section>

        {part && popupOpen && (
          <PartPopup partId={part.id} partNumber={part.part_number} description={part.description} onClose={() => setPopupOpen(false)} />
        )}

        {part && (
          <section className="grid gap-4 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:grid-cols-3 sm:p-6">
            <div className="flex flex-col gap-1.5 sm:col-span-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Part number</span>
              <p className="font-bold">{part.part_number}</p>
            </div>
            <label className="flex flex-col gap-1.5 sm:col-span-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Description</span>
              <input className={input} defaultValue={part.description ?? ""} onBlur={(e) => savePart({ description: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-800">Category</span>
              <input className={input} defaultValue={part.category ?? ""} onBlur={(e) => savePart({ category: e.target.value })} />
            </label>
          </section>
        )}

        {part && (
          <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">Cross-references</h2>
              <button type="button" onClick={addRef} className="inline-flex items-center gap-1.5 rounded-[10px] border border-dashed border-brand-500 bg-brand-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-brand-700 transition duration-200 hover:bg-brand-100">
                <Plus size={14} strokeWidth={2} aria-hidden /> Add reference
              </button>
            </div>
            <div className="overflow-x-auto rounded-[14px] border border-line">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2">Company</th>
                    <th className="px-3 py-2">Reference number</th>
                    <th className="px-3 py-2">Source</th>
                    <th className="px-3 py-2">Verified</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {partRefs.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-4 text-muted">No references yet. Add one above.</td></tr>
                  )}
                  {partRefs.map((r) => (
                    <tr key={r.id} className="border-t border-line align-middle">
                      <td className="px-3 py-2">
                        <select className={input} value={r.company_id} onChange={(e) => saveRef(r.id, { company_id: e.target.value })}>
                          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2"><input className={input} defaultValue={r.reference} onBlur={(e) => saveRef(r.id, { reference: e.target.value.trim() })} /></td>
                      <td className="px-3 py-2"><input className={input} defaultValue={r.source ?? ""} onBlur={(e) => saveRef(r.id, { source: e.target.value })} /></td>
                      <td className="px-3 py-2">
                        <input type="checkbox" className="h-4 w-4 accent-brand-900" checked={r.verified} onChange={(e) => saveRef(r.id, { verified: e.target.checked })} aria-label="Verified" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => deleteRef(r.id)} aria-label={`Remove ${companyName(r.company_id)} reference`} className="rounded-lg p-2 text-red-700 transition duration-200 hover:bg-red-50">
                          <Trash2 size={16} strokeWidth={1.5} aria-hidden />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted">{status}</p>
          </section>
        )}
      </main>
    </div>
  );
}
