/** Require an explicitly selected Supabase project and matching deployment environment. */
export function isApprovedAuthDatabaseConfigured(): boolean {
  const value = process.env.DATABASE_URL;
  const projectRef = process.env.SUPABASE_PROJECT_REF?.trim();
  const configuredEnvironment = process.env.DATABASE_ENVIRONMENT;
  const runtimeEnvironment = process.env.VERCEL_ENV ??
    (process.env.NODE_ENV === "production" ? "production" : "development");
  if (!value || !projectRef || !/^[a-z0-9]+$/i.test(projectRef)) return false;
  if (configuredEnvironment !== runtimeEnvironment) return false;
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const normalizedRef = projectRef.toLowerCase();
    if (hostname === `db.${normalizedRef}.supabase.co`) return true;
    if (!hostname.endsWith(".pooler.supabase.com")) return false;
    const username = decodeURIComponent(url.username).toLowerCase();
    return username.endsWith(`.${normalizedRef}`);
  } catch {
    return false;
  }
}
