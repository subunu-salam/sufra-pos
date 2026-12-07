import {
  ChefHat, LayoutGrid, MonitorSmartphone, QrCode, Smartphone, ShieldCheck, Package, ScanLine, TrendingUp, Building2, UserPlus,
  type LucideIcon,
} from "lucide-react";

export interface NavItem { href: string; label: string; hint: string; icon: LucideIcon; count?: "tickets" | "flags" }
export interface NavGroup { group: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  { group: "Service", items: [
    { href: "/pos", label: "Register", hint: "Take orders and payments", icon: MonitorSmartphone },
    { href: "/kitchen", label: "Kitchen", hint: "Live tickets and wait times", icon: ChefHat, count: "tickets" },
    { href: "/floor", label: "Floor", hint: "Tables and their status", icon: LayoutGrid },
    { href: "/guest", label: "Table ordering", hint: "Guest QR, split and pay", icon: QrCode },
  ]},
  { group: "Owner", items: [
    { href: "/owner", label: "Owner app", hint: "Live numbers and the assistant", icon: Smartphone },
    { href: "/guardian", label: "Guardian", hint: "Fraud and leakage alerts", icon: ShieldCheck, count: "flags" },
    { href: "/inventory", label: "Inventory", hint: "Stock forecast and reorders", icon: Package },
    { href: "/menu-import", label: "Menu import", hint: "Photo to digital menu", icon: ScanLine },
    { href: "/insights", label: "Menu insights", hint: "Margins and price testing", icon: TrendingUp },
  ]},
  { group: "Platform", items: [
    { href: "/signup", label: "Sign up", hint: "Register a new restaurant", icon: UserPlus },
    { href: "/admin", label: "Partners", hint: "Approve restaurants and devices", icon: Building2 },
  ]},
];

export const ALL_NAV = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));
export const MOBILE_TABS = ["/pos", "/kitchen", "/floor", "/owner"];
