import { redirect } from "next/navigation";

import { getCurrentSession, getDefaultPortalRoute } from "@/lib/auth/session";
import { sanitizeRedirectPath } from "@/validations/auth";

export async function RedirectIfAuthenticated({
  redirectTo,
}: {
  redirectTo?: string;
}) {
  const session = await getCurrentSession();

  if (session) {
    const fallback = getDefaultPortalRoute();
    const target = sanitizeRedirectPath(redirectTo, fallback);
    const safeTarget =
      target === "/login" || target.startsWith("/login?") ? fallback : target;

    redirect(safeTarget);
  }

  return null;
}
