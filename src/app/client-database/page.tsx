"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import AppHeader from "@/components/AppHeader";

type Client = {
  id: string;
  name: string;
  address_line1: string | null;
  address_line2: string | null;
  suburb: string | null;
  city: string | null;
  postal_code: string | null;
  contact_name: string | null;
  mobile: string | null;
  email: string | null;
  notes: string | null;
};

const EMPTY = {
  name: "",
  address_line1: "",
  address_line2: "",
  suburb: "",
  city: "",
  postal_code: "",
  contact_name: "",
  mobile: "",
  email: "",
  notes: "",
};

const COLUMNS = "id,name,address_line1,address_line2,suburb,city,postal_code,contact_name,mobile,email,notes";

export default function ClientDatabasePage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);

  async function load() {
    const { data, error } = await supabase.from("clients").select(COLUMNS).order("name");
    if (error) { setMessage(`Could not load clients: ${error.message}`); return; }
    setClients((data ?? []) as Client[]);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const clean = (v: string) => v.trim() || null;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setMessage("Enter the client name."); return; }
    const { error } = await supabase.from("clients").insert({
      name: form.name.trim(),
      address_line1: clean(form.address_line1),
      address_line2: clean(form.address_line2),
      suburb: clean(form.suburb),
      city: clean(form.city),
      postal_code: clean(form.postal_code),
      contact_name: clean(form.contact_name),
      mobile: clean(form.mobile),
      email: clean(form.email),
      notes: clean(form.notes),
    });
    if (error) { setMessage(`Not saved: ${error.message}`); return; }
    setForm(EMPTY);
    setAdding(false);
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
  const shown = q
    ? clients.filter((c) => [c.name, c.contact_name, c.mobile, c.email, c.city].some((v) => (v ?? "").toLowerCase().includes(q)))
    : clients;
  const input = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-brand-900 outline-none focus:border-brand-500";
  const label = "text-xs font-semibold uppercase tracking-wide text-brand-800";
  const field = (key: keyof typeof EMPTY, text: string, span = "") => (
    <label className={`flex flex-col gap-1.5 ${span}`}>
      <span className={label}>{text}</span>
      <input className={input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <div className="min-h-dvh bg-brand-50 text-brand-900">
      <AppHeader />

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-8">
        <section className="rounded-[24px] bg-brand-900 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-wider text-brand-300">Client database</p>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Clients</h1>
          {message && <p className="mt-2 text-sm font-medium text-brand-100">{message}</p>}
        </section>

        <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">Clients</h2>
            <button type="button" onClick={() => { setForm(EMPTY); setAdding(true); }} className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 active:scale-[0.98]"><Plus size={14} aria-hidden /> Add client</button>
          </div>
          <input className={input} placeholder="Search name, contact, email, mobile or city" value={query} onChange={(e) => setQuery(e.target.value)} />
          {shown.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">{clients.length === 0 ? "No clients yet." : "No clients match."}</p>
          ) : (
            <div className="overflow-x-auto rounded-[14px] border border-line">
              <table className="w-full text-sm">
                <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2">Company</th>
                    <th className="px-3 py-2"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((c) => (
                    <tr key={c.id} className="border-t border-line">
                      <td className="px-3 py-2 font-medium text-brand-900">{c.name}</td>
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

      {adding && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-900/70 p-4 sm:p-8" role="dialog" aria-modal="true" aria-label="Add client">
          <div className="w-full max-w-2xl rounded-[20px] border border-line bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-brand-800">Add client</h2>
              <button type="button" onClick={() => setAdding(false)} aria-label="Close" className="rounded-full p-1.5 text-brand-800 hover:bg-brand-100"><X size={18} aria-hidden /></button>
            </div>
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
              {field("name", "Client name", "sm:col-span-2")}
              {field("address_line1", "Address line 1", "sm:col-span-2")}
              {field("address_line2", "Address line 2", "sm:col-span-2")}
              {field("suburb", "Suburb")}
              {field("city", "City")}
              {field("postal_code", "Postal code")}
              <div className="hidden sm:block" aria-hidden />
              <p className="text-xs font-bold uppercase tracking-wide text-brand-800 sm:col-span-2">Contact</p>
              {field("contact_name", "Contact name", "sm:col-span-2")}
              {field("mobile", "Mobile")}
              {field("email", "Email")}
              {field("notes", "Notes", "sm:col-span-2")}
              <div className="flex gap-3 sm:col-span-2">
                <button type="submit" className="rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition duration-200 hover:bg-brand-800 active:scale-[0.98]">Save client</button>
                <button type="button" onClick={() => setAdding(false)} className="rounded-xl border border-brand-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-brand-800 transition duration-200 hover:bg-brand-100">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
