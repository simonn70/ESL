import {
  Activity, BadgeDollarSign, BarChart3, Building2, CalendarDays, ClipboardList,
  CreditCard, FileClock, Gauge, History, Link2, Package, Radio, ReceiptText,
  Settings, ShieldCheck, Tags, UserRound, Users, WalletCards,
} from "lucide-react";

export type DashboardRole =
  | "platform_admin" | "owner" | "admin" | "event_manager"
  | "check_in_operator" | "billing_manager" | "viewer" | "attendee";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: any;
  roles?: DashboardRole[];
  exact?: boolean;
};

export type DashboardNavGroup = { label: string; items: DashboardNavItem[] };

const organizationRoles: DashboardRole[] = ["owner", "admin", "event_manager", "check_in_operator", "billing_manager", "viewer"];
const operationsRoles: DashboardRole[] = ["owner", "admin", "event_manager", "check_in_operator", "viewer"];
const managementRoles: DashboardRole[] = ["owner", "admin"];
const billingRoles: DashboardRole[] = ["owner", "billing_manager"];

export const organizationNavigation: DashboardNavGroup[] = [
  { label: "Workspace", items: [
    { label: "Overview", href: "/dashboard/admin", icon: Gauge, roles: organizationRoles, exact: true },
    { label: "Events", href: "/dashboard/admin/events", icon: CalendarDays, roles: operationsRoles },
    { label: "Tags", href: "/dashboard/admin/tags", icon: Radio, roles: operationsRoles },
    { label: "Tag catalog", href: "/dashboard/admin/catalog", icon: Package, roles: managementRoles },
    { label: "Tag orders", href: "/dashboard/admin/orders", icon: ReceiptText, roles: managementRoles },
    { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3, roles: operationsRoles },
  ]},
  { label: "Finance", items: [
    { label: "Usage", href: "/dashboard/admin/usage", icon: Activity, roles: billingRoles },
    { label: "Billing", href: "/dashboard/admin/billing", icon: CreditCard, roles: billingRoles },
  ]},
  { label: "Organization", items: [
    { label: "Members", href: "/dashboard/admin/admins", icon: Users, roles: managementRoles },
    { label: "Audit log", href: "/dashboard/admin/audit-log", icon: History, roles: managementRoles },
    { label: "Profile", href: "/dashboard/admin/profile", icon: Building2, roles: managementRoles },
    { label: "Settings", href: "/dashboard/admin/settings", icon: Settings, roles: managementRoles },
  ]},
];

export const platformNavigation: DashboardNavGroup[] = [
  { label: "Platform", items: [
    { label: "Overview", href: "/dashboard/platform", icon: Gauge, roles: ["platform_admin"], exact: true },
    { label: "Organizations", href: "/dashboard/platform/organizations", icon: Building2, roles: ["platform_admin"] },
    { label: "Tag inventory", href: "/dashboard/platform/tags", icon: Tags, roles: ["platform_admin"] },
    { label: "Products & prices", href: "/dashboard/platform/pricing", icon: BadgeDollarSign, roles: ["platform_admin"] },
  ]},
  { label: "Revenue", items: [
    { label: "Usage", href: "/dashboard/platform/usage", icon: Activity, roles: ["platform_admin"] },
    { label: "Invoices", href: "/dashboard/platform/invoices", icon: ReceiptText, roles: ["platform_admin"] },
    { label: "Adjustments", href: "/dashboard/platform/adjustments", icon: WalletCards, roles: ["platform_admin"] },
  ]},
  { label: "Operations", items: [
    { label: "Integrations", href: "/dashboard/platform/integrations", icon: Link2, roles: ["platform_admin"] },
    { label: "Jobs", href: "/dashboard/platform/jobs", icon: FileClock, roles: ["platform_admin"] },
    { label: "Audit log", href: "/dashboard/platform/audit-log", icon: ShieldCheck, roles: ["platform_admin"] },
    { label: "Settings", href: "/dashboard/platform/settings", icon: Settings, roles: ["platform_admin"] },
  ]},
];

export const attendeeNavigation: DashboardNavGroup[] = [
  { label: "My account", items: [
    { label: "Overview", href: "/dashboard/attendee", icon: Gauge, roles: ["attendee"], exact: true },
    { label: "My events", href: "/dashboard/attendee/events", icon: CalendarDays, roles: ["attendee"] },
    { label: "Passes", href: "/dashboard/attendee/passes", icon: ClipboardList, roles: ["attendee"] },
    { label: "Profile", href: "/dashboard/attendee/profile", icon: UserRound, roles: ["attendee"] },
    { label: "Privacy", href: "/dashboard/attendee/privacy", icon: ShieldCheck, roles: ["attendee"] },
  ]},
];

export const canAccessNavItem = (item: DashboardNavItem, role: DashboardRole) =>
  !item.roles || item.roles.includes(role);
