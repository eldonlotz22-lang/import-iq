import { BookOpen, Boxes, Car, ClipboardList, Clock, Clapperboard, Disc, FileText, GitCompare, Image as ImageIcon, RefreshCw, Settings, Upload, Users, Wrench, type LucideIcon } from "lucide-react";

export type Module = {
  slug: string;
  label: string;
  phase: 1 | 2 | 3 | 4 | 5;
  icon: LucideIcon;
  summary: string;
  home: boolean; // shown as a tile on the dashboard
};

// Dashboard tiles, in the order they appear (4 across, 3 down).
export const HOME_SLUGS = [
  "stock",
  "vehicles",
  "order-converter",
  "backorders",
  "technical-catalogue",
  "diagrams",
  "stock-reordering",
  "client-database",
  "videos",
  "settings",
  "claim-reports",
] as const;

// Pages behind the tiles, plus the tile entries. Entries with home: false are pages inside a tile.
export const MODULES: Module[] = [
  { slug: "vehicles", label: "VEHICLES", phase: 1, icon: Car, home: true,
    summary: "Pick make, model, engine and year. Copy vehicle details and parts." },
  { slug: "stock", label: "STOCK", phase: 1, icon: Boxes, home: true,
    summary: "Cross-references, stock imports and recipes for manufactured parts." },
  { slug: "order-converter", label: "CONVERTER", phase: 1, icon: ClipboardList, home: true,
    summary: "Turns customer orders into Omni stock codes and quantities, with corrections and a tab-separated export." },
  { slug: "backorders", label: "BACKORDERS", phase: 2, icon: Clock, home: true,
    summary: "Outstanding customer quantities, backorder age, what can be supplied today, and duplicate-order checks." },
  { slug: "technical-catalogue", label: "TECHNICAL CATALOGUE", phase: 3, icon: BookOpen, home: true,
    summary: "Vehicle to cylinder to kit to seal relationships, fitment notes, diagrams and known problems." },
  { slug: "diagrams", label: "DIAGRAMS", phase: 1, icon: ImageIcon, home: true,
    summary: "Folders of uploaded diagrams. Click a thumbnail to see it full size." },
  { slug: "stock-reordering", label: "STOCK REORDERING", phase: 2, icon: RefreshCw, home: true,
    summary: "Suggested orders from stock levels, on-order quantities and supplier lead times." },
  { slug: "client-database", label: "CLIENT DATABASE", phase: 2, icon: Users, home: true,
    summary: "Customer records with address and contact. Customer data is not loaded yet." },
  { slug: "parts", label: "Parts & Cross-References", phase: 1, icon: Disc, home: false,
    summary: "Review, approve and correct cross-references, with source, who verified each one, and claim history." },
  { slug: "videos", label: "VIDEOS", phase: 5, icon: Clapperboard, home: true,
    summary: "Placeholder. Not built yet." },
  { slug: "settings", label: "SETTINGS", phase: 5, icon: Settings, home: true,
    summary: "Placeholder. Not built yet." },
  { slug: "claim-reports", label: "CLAIM REPORTS", phase: 2, icon: FileText, home: true,
    summary: "Log returned parts reported as faulty, and track each claim." },
  { slug: "data-imports", label: "Data Imports", phase: 1, icon: Upload, home: false,
    summary: "Upload Excel and CSV files with column mapping, validation and duplicate checks." },
  { slug: "manufacturing", label: "Recipes", phase: 2, icon: Wrench, home: false,
    summary: "A part number that holds its recipe: the components used, their availability and how many can be made from stock." },
  { slug: "stock-enquiry", label: "Stock Enquiry", phase: 1, icon: GitCompare, home: false,
    summary: "Stock on hand, reserved, available and on order, with the update time shown." },
];

export function findModule(slug: string) {
  return MODULES.find((m) => m.slug === slug);
}

export function homeModules(): Module[] {
  return HOME_SLUGS.map((slug) => findModule(slug)).filter((m): m is Module => Boolean(m));
}
