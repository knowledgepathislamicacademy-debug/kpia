export function isMaintenanceModeEnabled(): boolean {
  return process.env.MAINTENANCE_MODE === "true";
}