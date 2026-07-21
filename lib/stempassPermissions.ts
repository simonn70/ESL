export const stempassPermissions = {
  events: { view: true, create: true, edit: true, delete: true },
  attendees: { view: true, create: true, edit: true, import: true },
  registration: { scan: true, manage: true },
  tags: { view: true, assign: true, manage: true, sync: true },
  reports: { view: true, export: true },
  settings: { view: true, edit: true },
  admins: { manage: true },
};

export type StemPassPermissions = typeof stempassPermissions;

export const hasStemPassPermission = (
  permissions: Partial<StemPassPermissions> | undefined,
  area: keyof StemPassPermissions,
  action: string
) => {
  const areaPermissions = permissions?.[area] as Record<string, boolean> | undefined;
  return Boolean(areaPermissions?.[action]);
};
