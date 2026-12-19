import {
  BookOpen,
  Boxes,
  ClipboardList,
  Clock,
  GitCompare,
  Car,
  Image as ImageIcon,
  Upload,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type Module = {
  slug: string;
  label: string;
  phase: 1 | 2 | 3 | 4 | 5;
  icon: LucideIcon;
  summary: string;
};

// Home tiles and internal pages. Each entry is a placeholder until its phase is built.
export const MODULES: Module[] = [
  {
    slug: "vehicles",
    label: "Vehicles",
    phase: 1,
    icon: Car,
    summary: "Pick make, model, engine and year. Add, edit and export vehicle applications.",
  },
  {
    slug: "diagrams",
    label: "Diagrams",
    phase: 1,
    icon: ImageIcon,
    summary: "Upload exploded views and diagrams. Click a thumbnail to see it full size.",
  },
  {
    slug: "stock-enquiry",
    label: "Stock Enquiry",
    phase: 1,
    icon: Boxes,
    summary: "Stock on hand, reserved, available, on order, and manufacturing feasibility, with the update time shown.",
  },
  {
    slug: "order-converter",
    label: "Order Converter",
    phase: 1,
    icon: ClipboardList,
    summary: "Turns customer orders into Omni stock codes and quantities, with corrections and a tab-separated export.",
  },
  {
    slug: "parts",
    label: "Parts & Cross-References",
    phase: 1,
    icon: GitCompare,
    summary: "Review, approve and correct references, with source, confidence and who verified each one.",
  },
  {
    slug: "data-imports",
    label: "Data Imports",
    phase: 1,
    icon: Upload,
    summary: "Upload Excel and CSV files with column mapping, validation, duplicate checks and import history.",
  },
  {
    slug: "backorders",
    label: "Backorders",
    phase: 2,
    icon: Clock,
    summary: "Outstanding customer quantities, backorder age, what can be supplied today, and duplicate-order checks.",
  },
  {
    slug: "manufacturing",
    label: "Manufacturing",
    phase: 2,
    icon: Wrench,
    summary: "Bills of materials, component availability and how many finished kits can be made from current stock.",
  },
  {
    slug: "technical-catalogue",
    label: "Technical Catalogue",
    phase: 3,
    icon: BookOpen,
    summary: "Vehicle to cylinder to kit to seal relationships, fitment notes, diagrams and known problems.",
  },
];

export function findModule(slug: string) {
  return MODULES.find((m) => m.slug === slug);
}
