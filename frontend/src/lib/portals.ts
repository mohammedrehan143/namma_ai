export interface PortalConfig {
  slug: string;
  departmentId: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  isEmergency: boolean;
  iconName:
    | "ShieldAlert"
    | "Ambulance"
    | "Flame"
    | "Construction"
    | "Trash2"
    | "Waves"
    | "Droplets"
    | "Zap"
    | "Trees";
  headerBg: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  buttonBg: string;
}

export const PORTALS: PortalConfig[] = [
  {
    slug: "police",
    departmentId: "POLICE",
    title: "Police & Law Enforcement Portal",
    shortTitle: "Police Portal",
    subtitle: "Crime, theft, assault, harassment, accidents & law-and-order dispatch",
    badge: "EMERGENCY • 100 / 112",
    isEmergency: true,
    iconName: "ShieldAlert",
    headerBg: "bg-indigo-950",
    accentText: "text-indigo-400",
    accentBg: "bg-indigo-950/80",
    accentBorder: "border-indigo-500/40",
    buttonBg: "bg-indigo-600 hover:bg-indigo-500",
  },
  {
    slug: "ambulance",
    departmentId: "AMBULANCE",
    title: "Ambulance & Medical Emergency Portal",
    shortTitle: "Ambulance Portal",
    subtitle: "Medical trauma, cardiac emergencies, injuries & ambulance dispatch",
    badge: "EMERGENCY • 108",
    isEmergency: true,
    iconName: "Ambulance",
    headerBg: "bg-rose-950",
    accentText: "text-rose-400",
    accentBg: "bg-rose-950/80",
    accentBorder: "border-rose-500/40",
    buttonBg: "bg-rose-600 hover:bg-rose-500",
  },
  {
    slug: "fire",
    departmentId: "FIRE",
    title: "Fire & Rescue Services Portal",
    shortTitle: "Fire & Rescue Portal",
    subtitle: "Fire outbreaks, gas leaks, explosions & rescue operations",
    badge: "EMERGENCY • 101",
    isEmergency: true,
    iconName: "Flame",
    headerBg: "bg-orange-950",
    accentText: "text-orange-400",
    accentBg: "bg-orange-950/80",
    accentBorder: "border-orange-500/40",
    buttonBg: "bg-orange-600 hover:bg-orange-500",
  },
  {
    slug: "roads",
    departmentId: "ROADS",
    title: "Roads & Infrastructure Portal",
    shortTitle: "Roads Portal",
    subtitle: "Potholes, asphalt damage, road cave-ins & traffic hazards",
    badge: "CIVIC • ROADS",
    isEmergency: false,
    iconName: "Construction",
    headerBg: "bg-slate-900",
    accentText: "text-amber-400",
    accentBg: "bg-amber-950/70",
    accentBorder: "border-amber-500/40",
    buttonBg: "bg-amber-600 hover:bg-amber-500",
  },
  {
    slug: "sanitation",
    departmentId: "SANITATION",
    title: "Sanitation & Solid Waste Portal",
    shortTitle: "Sanitation Portal",
    subtitle: "Garbage dumps, litter, debris & municipal waste collection",
    badge: "CIVIC • WASTE",
    isEmergency: false,
    iconName: "Trash2",
    headerBg: "bg-slate-900",
    accentText: "text-emerald-400",
    accentBg: "bg-emerald-950/70",
    accentBorder: "border-emerald-500/40",
    buttonBg: "bg-emerald-600 hover:bg-emerald-500",
  },
  {
    slug: "drainage",
    departmentId: "DRAINAGE",
    title: "Drainage & Sewage Portal",
    shortTitle: "Drainage Portal",
    subtitle: "Blocked storm drains, open manholes, flooding & sewage leaks",
    badge: "CIVIC • DRAINAGE",
    isEmergency: false,
    iconName: "Waves",
    headerBg: "bg-slate-900",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-950/70",
    accentBorder: "border-cyan-500/40",
    buttonBg: "bg-cyan-600 hover:bg-cyan-500",
  },
  {
    slug: "water",
    departmentId: "WATER",
    title: "Water Supply & Pipelines Portal",
    shortTitle: "Water Portal",
    subtitle: "Pipeline bursts, water leakage, contamination & supply issues",
    badge: "CIVIC • WATER",
    isEmergency: false,
    iconName: "Droplets",
    headerBg: "bg-slate-900",
    accentText: "text-sky-400",
    accentBg: "bg-sky-950/70",
    accentBorder: "border-sky-500/40",
    buttonBg: "bg-sky-600 hover:bg-sky-500",
  },
  {
    slug: "electrical",
    departmentId: "ELECTRICAL",
    title: "Electricity & Streetlights Portal",
    shortTitle: "Electrical Portal",
    subtitle: "Broken streetlights, power outages, transformers & hanging wires",
    badge: "CIVIC • POWER",
    isEmergency: false,
    iconName: "Zap",
    headerBg: "bg-slate-900",
    accentText: "text-yellow-400",
    accentBg: "bg-yellow-950/70",
    accentBorder: "border-yellow-500/40",
    buttonBg: "bg-yellow-600 hover:bg-yellow-500",
  },
  {
    slug: "public_works",
    departmentId: "PUBLIC_WORKS",
    title: "Public Works & Parks Portal",
    shortTitle: "Public Works Portal",
    subtitle: "Fallen trees, damaged footpaths, parks & general civic issues",
    badge: "CIVIC • WORKS",
    isEmergency: false,
    iconName: "Trees",
    headerBg: "bg-slate-900",
    accentText: "text-teal-400",
    accentBg: "bg-teal-950/70",
    accentBorder: "border-teal-500/40",
    buttonBg: "bg-teal-600 hover:bg-teal-500",
  },
];

export function getPortalBySlug(slug: string): PortalConfig | undefined {
  const normalized = slug.toLowerCase();
  return PORTALS.find((p) => p.slug === normalized);
}

export function getPortalByDepartmentId(departmentId?: string | null): PortalConfig | undefined {
  if (!departmentId) return undefined;
  const upper = departmentId.toUpperCase();
  return PORTALS.find((p) => p.departmentId === upper);
}
