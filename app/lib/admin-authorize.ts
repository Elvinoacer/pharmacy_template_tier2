import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser, AuthError } from "@/app/lib/auth";
import { getTenant } from "@/app/lib/tenant";
import { requirePermission } from "@/app/lib/platform/policy";
import { canAccessAdminPath } from "@/app/lib/platform/admin-access";
import type { Permission } from "@/app/lib/platform/permissions";

/** Pages authorize before fetching data; layouts can be reused on navigation. */
export async function getAdminPageUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  const pathname = (await headers()).get("x-pathname") || "/admin";
  if (!canAccessAdminPath(user, pathname)) redirect("/admin");
  return user;
}

/** API handlers and actions must authorize independently of page navigation. */
export async function requireAdminPermission(permission: Permission) {
  const user = await getSessionUser();
  const tenant = await getTenant();
  if (!tenant.pharmacyId) throw new AuthError("Select a pharmacy first", 403);
  return requirePermission(user, permission);
}
