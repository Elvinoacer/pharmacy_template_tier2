import { AsyncLocalStorage } from "node:async_hooks";
export const STAFF_PHARMACY_COOKIE = "aether_staff_pharmacy";
export const PUBLIC_PHARMACY_COOKIE = "aether_pharmacy";

export const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

export type TenantStore = {
  pharmacyId: string | null;
  slug: string | null;
  bypass: boolean;
};

const globalTenant = globalThis as unknown as {
  __aether_tenant_als?: AsyncLocalStorage<TenantStore>;
  __aether_tenant_scopes?: Map<number, TenantStore>;
  __aether_tenant_hook?: boolean;
};

export const tenantAls: AsyncLocalStorage<TenantStore> =
  globalTenant.__aether_tenant_als ??
  (globalTenant.__aether_tenant_als = new AsyncLocalStorage<TenantStore>());

export function boundTenant(): TenantStore | undefined {
  return tenantAls.getStore();
}

export function withPlatformBypass<T>(fn: () => T): T {
  const store = { pharmacyId: null, slug: null, bypass: true };
  return tenantAls.run(store, fn);
}

export function withPharmacy<T>(pharmacyId: string, fn: () => T, slug?: string | null): T {
  const store = { pharmacyId, slug: slug ?? null, bypass: false };
  return tenantAls.run(store, fn);
}

export function failClosedId(): string {
  return ZERO_UUID;
}

export function peekTenant(): TenantStore | undefined {
  return boundTenant();
}
