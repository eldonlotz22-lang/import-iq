"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { House, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import AppHeader from "@/components/AppHeader";

type Client = { id: string; name: string };
type Claim = {
  id: string;
  claim_number: string | null;
  part_number: string;
  quantity: number;
  returned_on: string;
  reason: string | null;
  faulty: boolean;
  status: string;
  notes: string | null;
  invoice_number: string | null;
  credit_note_number: string | null;
  company_rfc_number: string | null;
  outcome: string | null;
  clients: { name: string } | null;
};

const STATUSES = ["open", "approved", "rejected", "credited"] as const;
const OUTCOMES = [
  { value: "pass", label: "Pass" },
  { value: "fail", label: "Fail" },
  { value: "goodwill", label: "Goodwill" },
  { value: "inconclusive", label: "Inconclusive" },
] as const;

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function newClaimNumber() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `CLM-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export default function ClaimReportsPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [clients, setClients] = useState<Client[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [message, setMessage] = useState("");
  const blank = { part_number: "", client_id: "", quantity: "1", returned_on: "", reason: "", faulty: true, invoice_number: "", credit_note_number: "", company_rfc_number: "", outcome: "", notes: "" };
  const [form, setForm] = useState(blank);

  // Set today's date after the page loads, so the server build does not read the clock.
  useEffect(() => { setForm((f) => (f.returned_on ? f : { ...f, returned_on: todayIso() })); }, []);

  async function load() {
    const [c, cl] = await Promise.all([
      supabase.from("clients").select("id,name").order("name"),
      supabase.from("claims").select("id,claim_number,part_number,quantity,returned_on,reason,faulty,status,notes,invoice_number,credit_note_number,company_rfc_number,outcome,clients(name)").order("returned_on", { ascending: false }),
    ]);
    if (c.error || cl.error) { setMessage(`Could not load: ${(c.error ?? cl.error)?.message}`); return; }
    setClients((c.data ?? []) as Client[]);
    setClaims((cl.data ?? []) as unknown as Claim[]);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const partNumber = form.part_number.trim();
    if (!partNumber) { setMessage("Enter the part number that was returned."); return; }
    const qty = Number(form.quantity);
    if (!(qty > 0)) { setMessage("Quantity must be more than zero."); return; }

    // Link to the part record when it exists, so the claim shows in that part's history.
    const { data: part } = await supabase.from("parts").select("id").eq("part_number", partNumber).maybeSingle();
    const { error } = await supabase.from("claims").insert({
      claim_number: newClaimNumber(),
      part_number: partNumber,
      part_id: part?.id ?? null,
      client_id: form.client_id || null,
      quantity: qty,
      returned_on: form.returned_on,
      reason: form.reason.trim() || null,
      faulty: form.faulty,
      invoice_number: form.invoice_number.trim() || null,
      credit_note_number: form.credit_note_number.trim() || null,
      company_rfc_number: form.company_rfc_number.trim() || null,
      outcome: form.outcome || null,
      notes: form.notes.trim() || null,
    });
    if (error) { setMessage(`Claim not saved: ${error.message}`); return; }
    setForm({ ...blank, returned_on: todayIso() });
    setMessage(part ? "Claim saved and added to the part history." : "Claim saved. This part number is not in the parts list yet, so it will show in history once it is added.");
    await load();
  }

  async function setOutcome(c: Claim, outcome: string) {
    const { error } = await supabase.from("claims").update({ outcome: outcome || null, updated_at: new Date().toISOString() }).eq("id", c.id);
    if (error) { setMessage(`Not updated: ${error.message}`); return; }
    await load();
  }

  async function setStatus(c: Claim, status: string) {
    const { error } = await supabase.from("claims").update({ status, updated_at: new Date().toISOString() }).eq("id", c.id);
    if (error) { setMessage(`Not updated: ${error.message}`); return; }
    await load();
  }

  async function remove(c: Claim) {
    if (!window.confirm(`Delete claim ${c.claim_number ?? ""} for ${c.part_number}? This cannot be undone.`)) return;
    const { error } = await supabase.from("claims").delete().eq("id", c.id);
    if (error) { setMessage(`Not deleted: ${error.message}`); return; }
    setMessage("Claim deleted.");
    await load();
  }

  const input = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-brand-900 outline-none focus:border-brand-500";
  const label = "text-xs font-semibold uppercase tracking-wide text-brand-800";

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <AppHeader />

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Claim reports</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Returned parts</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">Log a part returned as faulty. The claim appears in that part's history.</p>
          {message && <p className="mt-3 text-sm font-medium text-brand-100">{message}</p>}
        </section>

        <form onSubmit={save} className="grid gap-4 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:grid-cols-2">
          <label className="flex flex-col gap-1.5"><span className={label}>Part number</span><input className={input} value={form.part_number} onChange={(e) => setForm({ ...form, part_number: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Client</span>
            <select className={input} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">No client selected</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5"><span className={label}>Quantity</span><input type="number" min="1" step="1" className={input} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Date returned</span><input type="date" className={input} value={form.returned_on} onChange={(e) => setForm({ ...form, returned_on: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Invoice number</span><input className={input} value={form.invoice_number} onChange={(e) => setForm({ ...form, invoice_number: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Credit note number</span><input className={input} value={form.credit_note_number} onChange={(e) => setForm({ ...form, credit_note_number: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Company RFC number</span><input className={input} value={form.company_rfc_number} onChange={(e) => setForm({ ...form, company_rfc_number: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Outcome</span>
            <select className={input} value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })}>
              <option value="">Not decided</option>
              {OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className={label}>Reason</span><input className={input} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={form.faulty} onChange={(e) => setForm({ ...form, faulty: e.target.checked })} /> Confirmed faulty</label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className={label}>Notes</span><input className={input} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 active:scale-[0.98]">Save claim</button>
          </div>
        </form>

        <section className="rounded-[20px] border border-line bg-white p-5 shadow-sm">
          {claims.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No claims yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-[14px] border border-line">
              <table className="w-full text-sm">
                <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2">Claim</th>
                    <th className="px-3 py-2">Part</th>
                    <th className="px-3 py-2">Client</th>
                    <th className="px-3 py-2">Qty</th>
                    <th className="px-3 py-2">Returned</th>
                    <th className="px-3 py-2">Invoice</th>
                    <th className="px-3 py-2">Credit note</th>
                    <th className="px-3 py-2">Company RFC</th>
                    <th className="px-3 py-2">Reason</th>
                    <th className="px-3 py-2">Outcome</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((c) => (
                    <tr key={c.id} className="border-t border-line align-top">
                      <td className="px-3 py-2 font-medium text-brand-900">{c.claim_number || "-"}</td>
                      <td className="px-3 py-2 font-medium text-brand-900">{c.part_number}</td>
                      <td className="px-3 py-2 text-muted">{c.clients?.name || "-"}</td>
                      <td className="px-3 py-2 text-muted">{c.quantity}</td>
                      <td className="px-3 py-2 text-muted">{c.returned_on}</td>
                      <td className="px-3 py-2 text-muted">{c.invoice_number || "-"}</td>
                      <td className="px-3 py-2 text-muted">{c.credit_note_number || "-"}</td>
                      <td className="px-3 py-2 text-muted">{c.company_rfc_number || "-"}</td>
                      <td className="px-3 py-2 text-muted">{c.reason || "-"}</td>
                      <td className="px-3 py-2">
                        <select aria-label="Outcome" className="rounded-lg border border-line bg-white px-2 py-1 text-xs font-semibold" value={c.outcome ?? ""} onChange={(e) => setOutcome(c, e.target.value)}>
                          <option value="">Not decided</option>
                          {OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select aria-label="Status" className="rounded-lg border border-line bg-white px-2 py-1 text-xs font-semibold capitalize" value={c.status} onChange={(e) => setStatus(c, e.target.value)}>
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => remove(c)} aria-label={`Delete claim ${c.claim_number ?? ""}`} className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
