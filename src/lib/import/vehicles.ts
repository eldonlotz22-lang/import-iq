import type { CheckedRow } from "./engine";

export type VehicleRecord = {
  make: string;
  model: string;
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

const num = (s: string) => (s === "" ? null : Number(s.replace(/,/g, "")));
const text = (s: string) => (s === "" ? null : s);

// Turns a checked row into a database record. Only rows without errors should be passed in.
export function toVehicleRecord(r: CheckedRow, sourceFile: string): VehicleRecord {
  const v = r.values;
  return {
    make: v.make,
    model: v.model,
    engine_size_l: num(v.engineSize),
    engine_code: text(v.engineCode),
    capacity_cc: num(v.capacity) === null ? null : Math.round(num(v.capacity) as number),
    year_from: num(v.yearFrom),
    year_to_text: text(v.yearTo),
    status: text(v.status),
    sources_count: num(v.sources) === null ? null : Math.round(num(v.sources) as number),
    found_in: text(v.foundIn),
    check_notes: text(v.notes),
    source_file: sourceFile,
    source_sheet: v.sheet,
    source_row: Number(v.row),
  };
}
