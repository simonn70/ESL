export const dashboardHomeFor = (account?: { role?: string; membershipRole?: string } | null) => {
  if (account?.role === "super_admin") return "/dashboard/platform";
  return "/dashboard/admin";
};
