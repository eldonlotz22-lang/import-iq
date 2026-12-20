"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { House, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Client = { id: string; name: string; mobile: string | null; email: string | null; turnover: string | null; notes: string | null };

const EMPTY = { name: "", mobile: "", email: "", turnover: "", notes: "" };

export default function ClientDatabasePage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const { data, error } = await supabase.from("clients").select("id,name,mobile,email,turnover,notes").order("name");
    if (error) { setMessage(`Could not load clients: ${error.message}`); return; }
    setClients((data ?? []) as Client[]);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setMessage("Enter the client name."); return; }
    const { error } = await supabase.from("clients").insert({
      name: form.name.trim(),
      mobile: form.mobile.trim() || null,
      email: form.email.trim() || null,
      turnover: form.turnover.trim() || null,
      notes: form.notes.trim() || null,
    });
    if (error) { setMessage(`Not saved: ${error.message}`); return; }
    setForm(EMPTY);
    setMessage("Client saved.");
    await load();
  }

  async function remove(c: Client) {
    if (!window.confirm(`Delete ${c.name}? Their claims stay but lose the client link.`)) return;
    const { error } = await supabase.from("clients").delete().eq("id", c.id);
    if (error) { setMessage(`Not deleted: ${error.message}`); return; }
    setMessage("Client deleted.");
    await load();
  }

  const q = query.trim().toLowerCase();
  const shown = q ? clients.filter((c) => [c.name, c.mobile, c.email].some((v) => (v ?? "").toLowerCase().includes(q))) : clients;
  const input = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-brand-900 outline-none focus:border-brand-500";
  const label = "text-xs font-semibold uppercase tracking-wide text-brand-800";

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-brand-800 bg-brand-900 px-4 py-3 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coastal-components-logo-white.png" alt="Coastal Components" className="h-9 w-auto" />
        <Link href="/" aria-label="Home" className="flex items-center text-white transition duration-200 hover:opacity-80 active:scale-[0.97]"><House size={36} strokeWidth={2.2} aria-hidden /></Link>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Client database</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Clients</h1>
          {message && <p className="mt-2 text-sm font-medium text-brand-100">{message}</p>}
        </section>

        <form onSubmit={add} className="grid gap-4 rounded-[20px] border border-line bg-white p-5 shadow-sm sm:grid-cols-2">
          <label className="flex flex-col gap-1.5"><span className={label}>Name</span><input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Mobile</span><input className={input} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Email</span><input className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5"><span className={label}>Turnover</span><input className={input} value={form.turnover} onChange={(e) => setForm({ ...form, turnover: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5 sm:col-span-2"><span className={label}>Notes</span><input className={input} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 active:scale-[0.98]">Save client</button>
          </div>
        </form>

        <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5 shadow-sm">
          <input className={input} placeholder="Search name, mobile or email" value={query} onChange={(e) => setQuery(e.target.value)} />
          {shown.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">{clients.length === 0 ? "No clients yet." : "No clients match."}</p>
          ) : (
            <div className="overflow-x-auto rounded-[14px] border border-line">
              <table className="w-full text-sm">
                <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Mobile</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">Turnover</th>
                    <th className="px-3 py-2"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((c) => (
                    <tr key={c.id} className="border-t border-line">
                      <td className="px-3 py-2 font-medium text-brand-900">{c.name}</td>
                      <td className="px-3 py-2 text-muted">{c.mobile || "-"}</td>
                      <td className="px-3 py-2 text-muted">{c.email || "-"}</td>
                      <td className="px-3 py-2 text-muted">{c.turnover || "-"}</td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => remove(c)} aria-label={`Delete ${c.name}`} className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden /></button>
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
