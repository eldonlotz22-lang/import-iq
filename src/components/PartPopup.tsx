"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Stock = {
  stock_code: string;
  description: string | null;
  category: string | null;
  bl: string | null;
  weight: number | null;
  application: string | null;
  fitment: string | null;
  notes: string | null;
  bp_alt_ref: string | null;
  oe_ref: string | null;
  h_alt: string | null;
  new_pia: string | null;
  global_parts: string | null;
  pbr: string | null;
  source_code: string | null;
};
type Catalogue = { image_url: string | null; make: string; model: string; type: string | null; engine: string | null; years: string | null; size: string | null };
type CrossRef = { reference: string; source: string | null; verified: boolean; company: string };
type ClaimRow = { id: string; claim_number: string | null; returned_on: string; quantity: number; reason: string | null; status: string; client: string | null };

const CATALOGUE_BASE = "https://www.capeparts.com";

const SPEC_LABELS: { key: keyof Stock; label: string }[] = [
  { key: "category", label: "Category" },
  { key: "bl", label: "B/L" },
  { key: "weight", label: "Weight" },
  { key: "application", label: "Application" },
  { key: "fitment", label: "Fitment" },
  { key: "notes", label: "Notes" },
];

const STOCK_REFS: { key: keyof Stock; label: string }[] = [
  { key: "oe_ref", label: "OE ref" },
  { key: "bp_alt_ref", label: "BP alt ref" },
  { key: "h_alt", label: "H alt" },
  { key: "new_pia", label: "New PIA" },
  { key: "global_parts", label: "Global parts" },
  { key: "pbr", label: "PBR" },
  { key: "source_code", label: "Source code" },
];

export function PartPopup({ partId, partNumber, description, onClose }: { partId: string; partNumber: string; description: string | null; onClose: () => void }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [stock, setStock] = useState<Stock | null>(null);
  const [image, setImage] = useState<Catalogue | null>(null);
  const [refs, setRefs] = useState<CrossRef[]>([]);
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, cat, r, cl] = await Promise.all([
        supabase.from("stock_items").select("stock_code,description,category,bl,weight,application,fitment,notes,bp_alt_ref,oe_ref,h_alt,new_pia,global_parts,pbr,source_code").eq("stock_code", partNumber).maybeSingle(),
        supabase.from("catalogue_parts").select("image_url,make,model,type,engine,years,size").eq("part_number", partNumber).limit(1).maybeSingle(),
        supabase.from("cross_references").select("reference,source,verified,companies(name)").eq("part_id", partId),
        supabase.from("claims").select("id,claim_number,returned_on,quantity,reason,status,clients(name)").eq("part_number", partNumber).order("returned_on", { ascending: false }),
      ]);
      if (s.error || cat.error || r.error || cl.error) setError("Could not load everything. Check you are signed in.");
      setClaims(
        ((cl.data as unknown as { id: string; claim_number: string | null; returned_on: string; quantity: number; reason: string | null; status: string; clients: { name: string } | null }[]) ?? []).map((c) => ({
          id: c.id,
          claim_number: c.claim_number,
          returned_on: c.returned_on,
          quantity: c.quantity,
          reason: c.reason,
          status: c.status,
          client: c.clients?.name ?? null,
        })),
      );
      setStock((s.data as Stock) ?? null);
      setImage((cat.data as Catalogue) ?? null);
      setRefs(
        ((r.data as unknown as { reference: string; source: string | null; verified: boolean; companies: { name: string } | null }[]) ?? []).map((x) => ({
          reference: x.reference,
          source: x.source,
          verified: x.verified,
          company: x.companies?.name ?? "Unknown company",
        })),
      );
      setLoading(false);
    })();
  }, [supabase, partId, partNumber]);

  const stockRefs = stock ? STOCK_REFS.map((f) => ({ label: f.label, value: (stock[f.key] as string | null) ?? "" })).filter((f) => f.value.trim() !== "") : [];
  const specs = stock ? SPEC_LABELS.map((f) => ({ label: f.label, value: stock[f.key] == null ? "" : String(stock[f.key]) })).filter((f) => f.value.trim() !== "") : [];
  const title = stock?.description || description || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/70 p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Part ${partNumber}`}>
      <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-[20px] bg-white p-5 shadow-xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Part number</p>
            <h2 className="text-xl font-bold text-brand-900">{partNumber}</h2>
            {title && <p className="text-sm text-muted">{title}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-brand-900 transition duration-200 hover:bg-brand-50">
            <X size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>

        {loading && <p className="text-sm text-muted">Loading…</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}

        {!loading && (
          <div className="flex flex-col gap-5">
            <section className="flex items-center justify-center rounded-[14px] border border-line bg-brand-50 p-4">
              {image?.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image.image_url.startsWith("http") ? image.image_url : CATALOGUE_BASE + image.image_url} alt={partNumber} className="max-h-72 w-auto object-contain" />
              ) : (
                <p className="py-10 text-sm text-muted">No image yet</p>
              )}
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-800">Specs</h3>
              {specs.length === 0 && !image ? (
                <p className="text-sm text-muted">No specs stored for this part.</p>
              ) : (
                <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {specs.map((f) => (
                    <div key={f.label} className="flex gap-2 border-b border-line pb-1">
                      <dt className="w-28 shrink-0 text-muted">{f.label}</dt>
                      <dd className="font-medium text-brand-900">{f.value}</dd>
                    </div>
                  ))}
                  {image && (
                    <>
                      {image.make && <div className="flex gap-2 border-b border-line pb-1"><dt className="w-28 shrink-0 text-muted">Make</dt><dd className="font-medium">{image.make}</dd></div>}
                      {image.model && <div className="flex gap-2 border-b border-line pb-1"><dt className="w-28 shrink-0 text-muted">Model</dt><dd className="font-medium">{image.model}</dd></div>}
                      {image.engine && <div className="flex gap-2 border-b border-line pb-1"><dt className="w-28 shrink-0 text-muted">Engine</dt><dd className="font-medium">{image.engine}</dd></div>}
                      {image.years && <div className="flex gap-2 border-b border-line pb-1"><dt className="w-28 shrink-0 text-muted">Years</dt><dd className="font-medium">{image.years}</dd></div>}
                      {image.size && <div className="flex gap-2 border-b border-line pb-1"><dt className="w-28 shrink-0 text-muted">Size</dt><dd className="font-medium">{image.size}</dd></div>}
                    </>
                  )}
                </dl>
              )}
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-800">Cross-references</h3>
              {stockRefs.length === 0 && refs.length === 0 ? (
                <p className="text-sm text-muted">No cross-references yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-[14px] border border-line">
                  <table className="w-full text-sm">
                    <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                      <tr>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2">Reference</th>
                        <th className="px-3 py-2">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stockRefs.map((f) => (
                        <tr key={f.label} className="border-t border-line">
                          <td className="px-3 py-2 text-muted">{f.label}</td>
                          <td className="px-3 py-2 font-medium text-brand-900">{f.value}</td>
                          <td className="px-3 py-2 text-muted">Stock file</td>
                        </tr>
                      ))}
                      {refs.map((r, i) => (
                        <tr key={`${r.company}-${r.reference}-${i}`} className="border-t border-line">
                          <td className="px-3 py-2 text-muted">{r.company}{r.verified ? " (verified)" : ""}</td>
                          <td className="px-3 py-2 font-medium text-brand-900">{r.reference}</td>
                          <td className="px-3 py-2 text-muted">{r.source || "Manual"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-800">Claim history</h3>
              {claims.length === 0 ? (
                <p className="text-sm text-muted">No claims on this part.</p>
              ) : (
                <div className="overflow-x-auto rounded-[14px] border border-line">
                  <table className="w-full text-sm">
                    <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-muted">
                      <tr>
                        <th className="px-3 py-2">Returned</th>
                        <th className="px-3 py-2">Claim</th>
                        <th className="px-3 py-2">Client</th>
                        <th className="px-3 py-2">Qty</th>
                        <th className="px-3 py-2">Reason</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {claims.map((c) => (
                        <tr key={c.id} className="border-t border-line">
                          <td className="px-3 py-2 text-muted">{c.returned_on}</td>
                          <td className="px-3 py-2 font-medium text-brand-900">{c.claim_number || "-"}</td>
                          <td className="px-3 py-2 text-muted">{c.client || "-"}</td>
                          <td className="px-3 py-2 text-muted">{c.quantity}</td>
                          <td className="px-3 py-2 text-muted">{c.reason || "-"}</td>
                          <td className="px-3 py-2 font-medium capitalize text-brand-900">{c.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
