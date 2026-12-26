"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MoreHorizontal,
  X,
  Search,
  Store,
  LogOut,
  ChevronRight,
  Phone,
} from "lucide-react";
import type { SessionUser } from "@/app/lib/types";
import {
  type WorkspaceRole,
  getWorkspaceGroups,
  getDestinationsForGroup,
  getDestinationForPath,
} from "@/app/lib/navigation/workspace-registry";
import { WorkspaceIcon } from "./WorkspaceIcons";
import { useNavigationProgress } from "./NavigationProgress";
import { logoutAction } from "@/app/actions/auth";
import { formatBadgeCount } from "@/app/components/shell/useShell";
import { AdminPlanStatusMobileCard } from "@/app/components/admin/AdminPlanStatus";

export function MobileWorkspaceDock({
  role,
  user,
  brand,
  attentionCounts = { count: 0, feel: 0 },
  onOpenCommandCenter,
  themeControl,
  pharmacySwitcher,
}: {
  role: WorkspaceRole;
  user: SessionUser;
  brand?: { name: string; slug?: string | null };
  attentionCounts?: { count: number; feel: number };
  onOpenCommandCenter: () => void;
  themeControl?: React.ReactNode;
  pharmacySwitcher?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { startNavigation, stage, targetHref: activeNavHref } = useNavigationProgress();
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);

  const groups = getWorkspaceGroups(role);
  // Pick primary groups (strictly 4 primary tabs)
  const primaryGroups = groups.filter((g) => g.mobilePrimary).slice(0, 4);
  // Secondary groups go into "More" sheet
  const secondaryGroups = groups.filter((g) => !primaryGroups.includes(g));

  const currentDest = getDestinationForPath(pathname, role);
  const activeGroupId = currentDest?.groupId || groups[0]?.id;

  const openSheet = () => {
    setSheetOpen(true);
    if (sheetRef.current && !sheetRef.current.open) {
      sheetRef.current.showModal();
    }
  };

  const closeSheet = () => {
    if (sheetRef.current?.open) {
      sheetRef.current.close();
    }
    setSheetOpen(false);
  };

  useEffect(() => {
    if (sheetRef.current?.open) {
      sheetRef.current.close();
    }
    setSheetOpen(false);
  }, [pathname]);

  const showEmergencyLine = role === "portal" || role === "caregiver";

  return (
    <>
      {/* Bottom Workspace Dock (4 Primary Tabs + More Sheet) */}
      <nav
        aria-label="Mobile workspace dock"
        className="afyvia-mobile-dock lg:hidden"
      >
        <div className="afyvia-mobile-dock-inner">
          {/* 4 Primary Tabs */}
          {primaryGroups.map((group) => {
            const isRouteActive = activeGroupId === group.id;
            const dests = getDestinationsForGroup(role, group.id, user);
            const targetHref =
              dests[0]?.href ||
              (role === "admin"
                ? "/admin"
                : role === "platform"
                  ? "/platform"
                  : role === "caregiver"
                    ? "/caregiver"
                    : "/portal");
            const isPending = activeNavHref === targetHref && stage !== "idle";

            let badgeCount = 0;
            if (group.id === "today" && attentionCounts.count > 0) {
              badgeCount = attentionCounts.count;
            } else if (group.id === "care" && attentionCounts.feel > 0) {
              badgeCount = attentionCounts.feel;
            }

            return (
              <Link
                key={group.id}
                href={targetHref}
                onClick={() => startNavigation(targetHref, group.label)}
                className={`afyvia-dock-item ${isRouteActive ? "active" : ""} ${isPending ? "is-navigating-pending" : ""}`}
                aria-current={isRouteActive ? "page" : undefined}
                title={group.label}
              >
                <span className="relative inline-flex items-center justify-center">
                  <WorkspaceIcon name={group.icon} size={20} />
                  {badgeCount > 0 && (
                    <span className="afyvia-dock-badge">
                      {formatBadgeCount(badgeCount)}
                    </span>
                  )}
                </span>
                <span className="afyvia-dock-label">{group.shortLabel}</span>
              </Link>
            );
          })}

          {/* 5th Tab: More (Opens Slide-up Sheet) */}
          <button
            type="button"
            onClick={openSheet}
            aria-expanded={sheetOpen}
            aria-haspopup="dialog"
            aria-label="More workspaces and settings"
            title="More workspaces"
            className={`afyvia-dock-item ${
              secondaryGroups.some((g) => g.id === activeGroupId) ? "active" : ""
            }`}
          >
            <MoreHorizontal size={20} aria-hidden="true" />
            <span className="afyvia-dock-label">More</span>
          </button>
        </div>
      </nav>

      {/* Bottom Slide-up Sheet for "More" Destinations */}
      <dialog
        ref={sheetRef}
        closedby="any"
        aria-label="More workspaces and actions"
        className="afyvia-mobile-sheet"
        onClose={() => setSheetOpen(false)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickedInDialog =
            rect.top <= e.clientY &&
            e.clientY <= rect.top + rect.height &&
            rect.left <= e.clientX &&
            e.clientX <= rect.left + rect.width;
          if (!clickedInDialog) closeSheet();
        }}
      >
        <div className="afyvia-mobile-sheet-content">
          <div className="afyvia-mobile-sheet-header">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-semibold text-[var(--admin-text)]">
                More Workspaces
              </h2>
              <p className="truncate text-xs text-[var(--admin-text-muted)]">
                {brand?.name || "Afyvia Workspace"}
              </p>
            </div>
            <button
              type="button"
              onClick={closeSheet}
              className="afyvia-mobile-sheet-close"
              aria-label="Close sheet"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {/* Pharmacy switcher if available */}
          {pharmacySwitcher && (
            <div className="border-b border-[var(--admin-border)] px-4 py-2.5">
              {pharmacySwitcher}
            </div>
          )}

          {role === "admin" && (
            <div
              className="border-b border-[var(--admin-border)] px-4 py-2.5"
              onClick={() => closeSheet()}
            >
              <AdminPlanStatusMobileCard />
            </div>
          )}

          {/* Quick Command Trigger in Sheet */}
          <div className="border-b border-[var(--admin-border)] px-4 py-2.5">
            <button
              type="button"
              onClick={() => {
                closeSheet();
                onOpenCommandCenter();
              }}
              className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--admin-border-control,var(--admin-border-2))] bg-[var(--admin-card-2)] px-3.5 py-2.5 text-sm font-medium text-[var(--admin-text)] transition-colors hover:bg-[var(--admin-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-accent)]"
            >
              <Search size={16} className="shrink-0 text-[var(--admin-accent)]" aria-hidden="true" />
              <span className="flex-1 truncate text-left">Search tasks, pages…</span>
            </button>
          </div>

          {/* Secondary Groups & Pages */}
          <div className="afyvia-mobile-sheet-body">
            {groups.map((group) => {
              const dests = getDestinationsForGroup(role, group.id, user);
              if (dests.length === 0) return null;

              return (
                <div key={group.id} className="mb-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--admin-text-soft)]">
                    <WorkspaceIcon name={group.icon} size={14} />
                    <span>{group.label}</span>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    {dests.map((dest) => {
                      const isItemActive = pathname === dest.href;
                      const isPending = activeNavHref === dest.href && stage !== "idle";
                      return (
                        <Link
                          key={dest.id}
                          href={dest.href}
                          onClick={() => {
                            startNavigation(dest.href, dest.label);
                            closeSheet();
                          }}
                          className={`afyvia-sheet-link ${isItemActive ? "active" : ""} ${isPending ? "is-navigating-pending" : ""}`}
                        >
                          <WorkspaceIcon name={dest.icon} size={17} />
                          <span className="flex-1 truncate">{dest.label}</span>
                          <ChevronRight size={15} className="shrink-0 text-[var(--admin-text-soft)]" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sheet Footer: Emergency (patient/caregiver), Storefront, Theme, Logout */}
          <div className="afyvia-mobile-sheet-footer">
            {showEmergencyLine && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-danger-soft)] px-3 py-2 text-xs font-medium text-[#b42318] dark:text-[#fca5a5]">
                <Phone size={14} className="shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  Emergency? Call{" "}
                  <a href="tel:999" className="font-bold underline">
                    999
                  </a>{" "}
                  or{" "}
                  <a href="tel:112" className="font-bold underline">
                    112
                  </a>
                </span>
              </div>
            )}

            <div className="mb-2 flex items-center justify-between gap-3">
              {brand?.slug ? (
                <Link
                  href={`/p/${brand.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-[var(--admin-text-muted)] hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)]"
                >
                  <Store size={16} aria-hidden="true" />
                  <span>View storefront</span>
                </Link>
              ) : (
                <span className="text-xs font-medium text-[var(--admin-text-soft)]">
                  Theme
                </span>
              )}
              {themeControl && (
                <div className="flex min-h-11 min-w-11 shrink-0 items-center justify-center">
                  {themeControl}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[var(--admin-border)] pt-2">
              <span className="min-w-0 flex-1 truncate text-xs text-[var(--admin-text-soft)]">
                {user.email}
              </span>
              <form action={logoutAction} className="shrink-0">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[#b42318] hover:bg-[var(--admin-danger-soft)] dark:text-[#fca5a5]"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
