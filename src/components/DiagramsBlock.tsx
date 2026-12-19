"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Row = { id: string; title: string; file_path: string };

// Dashboard block: shows the newest diagrams and links to the full Diagrams page.
export function DiagramsBlock() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [items, setItems] = useState<{ row: Row; url: string }[]>([]);
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const { data, count } = await supabase
        .from("diagrams")
        .select("id,title,file_path", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(4);
      setTotal(count ?? 0);
      const rows = (data ?? []) as Row[];
      if (rows.length === 0) return;
      const { data: signed } = await supabase.storage.from("diagrams").createSignedUrls(rows.map((r) => r.file_path), 3600);
      const urlFor = new Map((signed ?? []).map((s) => [s.path ?? "", s.signedUrl]));
      setItems(rows.map((row) => ({ row, url: urlFor.get(row.file_path) ?? "" })));
    })();
  }, [supabase]);

  return (
    <Link
      href="/diagrams"
      className="group flex flex-col gap-4 rounded-[22px] border border-white/25 p-5 text-white transition duration-200 hover:bg-white/5 active:scale-[0.99] sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-sm font-extrabold uppercase tracking-wide">Diagrams</p>
        <p className="mt-1 text-xs uppercase tracking-wider text-brand-300">{total === null ? "Loading" : `${total} uploaded`}</p>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:w-[360px]">
        {[0, 1, 2, 3].map((i) => {
          const it = items[i];
          return (
            <div key={i} className="aspect-square overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/20">
              {it?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.url} alt={it.row.title} className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />
              ) : null}
            </div>
          );
        })}
      </div>
    </Link>
  );
}
