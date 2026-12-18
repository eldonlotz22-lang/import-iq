// Import rules shared by the Data Imports screen. Pure functions, no I/O.

export type ImportKind = "stock" | "xref";

export type Field = {
  key: string;
  label: string;
  required: boolean;
  aliases: string[]; // normalised header names that map to this field automatically
};

export const FIELDS: Record<ImportKind, Field[]> = {
  stock: [
    { key: "code", label: "Stock code", required: true, aliases: ["stock code", "code", "item code", "stock number", "stock no", "cpd stock code"] },
    { key: "description", label: "Description", required: false, aliases: ["description", "item description", "desc", "cpd description"] },
    { key: "onHand", label: "Quantity on hand", required: false, aliases: ["on hand", "qty on hand", "quantity on hand", "stock on hand"] },
    { key: "category", label: "Category", required: false, aliases: ["category", "group", "prefix"] },
  ],
  xref: [
    { key: "customerRef", label: "Customer reference", required: true, aliases: ["customer reference", "customer ref", "customer part number", "car spares reference"] },
    { key: "cpdCode", label: "CPD stock code", required: true, aliases: ["cpd reference", "cpd code", "cpd stock code"] },
    { key: "description", label: "CPD description", required: false, aliases: ["cpd description", "description"] },
    { key: "additionalRef", label: "Additional customer reference", required: false, aliases: ["additional customer reference", "additional reference"] },
  ],
};

export type Mapping = Record<string, number>; // field key -> column index, -1 when unmapped

export function normaliseHeader(h: string) {
  return h.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

// Part numbers compare case-insensitively and ignore spaces. Original text is always kept for display.
export function partKey(s: string) {
  return String(s ?? "").trim().toUpperCase().replace(/\s+/g, "");
}

export function guessMapping(headers: string[], kind: ImportKind): Mapping {
  const out: Mapping = {};
  for (const field of FIELDS[kind]) {
    out[field.key] = headers.findIndex((h) => field.aliases.includes(normaliseHeader(h)));
  }
  return out;
}

export type CheckedRow = {
  line: number; // spreadsheet row number, header is row 1
  values: Record<string, string>;
  errors: string[];
  warnings: string[];
};

export type Summary = { total: number; clean: number; withWarnings: number; withErrors: number };

export function validate(
  rows: string[][],
  kind: ImportKind,
  mapping: Mapping,
): { checked: CheckedRow[]; summary: Summary } {
  const fields = FIELDS[kind];
  const get = (row: string[], key: string) => {
    const idx = mapping[key];
    return idx >= 0 ? String(row[idx] ?? "").trim() : "";
  };

  const checked: CheckedRow[] = rows.map((row, i) => {
    const values: Record<string, string> = {};
    for (const f of fields) values[f.key] = get(row, f.key);
    const errors: string[] = [];
    const warnings: string[] = [];
    for (const f of fields) {
      if (f.required && mapping[f.key] < 0) errors.push(`No column mapped for ${f.label}`);
      else if (f.required && !values[f.key]) errors.push(`Missing ${f.label.toLowerCase()}`);
    }
    if (kind === "stock" && values.onHand && isNaN(Number(values.onHand.replace(/,/g, "")))) {
      errors.push("Quantity on hand is not a number");
    }
    if (kind === "xref" && values.cpdCode && values.customerRef && partKey(values.cpdCode) === partKey(values.customerRef)) {
      warnings.push("Customer reference and CPD code are identical");
    }
    return { line: i + 2, values, errors, warnings };
  });

  // Duplicate detection within the file. Duplicates are flagged, never merged or dropped.
  if (kind === "stock") {
    const seen = new Map<string, number>();
    for (const r of checked) {
      const k = partKey(r.values.code ?? "");
      if (!k) continue;
      if (seen.has(k)) r.errors.push(`Duplicate stock code (also on line ${seen.get(k)})`);
      else seen.set(k, r.line);
    }
  } else {
    const byCustomer = new Map<string, CheckedRow[]>();
    for (const r of checked) {
      const k = partKey(r.values.customerRef ?? "");
      if (!k) continue;
      byCustomer.set(k, [...(byCustomer.get(k) ?? []), r]);
    }
    for (const group of byCustomer.values()) {
      if (group.length < 2) continue;
      for (const r of group) {
        const others = group.filter((o) => o !== r);
        const conflict = others.find((o) => partKey(o.values.cpdCode) !== partKey(r.values.cpdCode));
        const same = others.find((o) => partKey(o.values.cpdCode) === partKey(r.values.cpdCode));
        if (conflict) r.errors.push(`Same customer reference maps to a different CPD code (line ${conflict.line})`);
        else if (same) r.warnings.push(`Exact duplicate of line ${same.line}`);
      }
    }
  }

  const summary: Summary = {
    total: checked.length,
    clean: checked.filter((r) => r.errors.length === 0 && r.warnings.length === 0).length,
    withWarnings: checked.filter((r) => r.errors.length === 0 && r.warnings.length > 0).length,
    withErrors: checked.filter((r) => r.errors.length > 0).length,
  };
  return { checked, summary };
}
