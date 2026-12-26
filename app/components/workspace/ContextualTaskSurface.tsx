"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Compass } from "lucide-react";
import type { SessionUser } from "@/app/lib/types";
import {
  type WorkspaceRole,
  type ContextualAction,
  getContextualActions,
} from "@/app/lib/navigation/workspace-registry";
import { WorkspaceIcon } from "./WorkspaceIcons";
import { useNavigationProgress } from "./NavigationProgress";

export function ContextualTaskSurface({
  role,
  user,
}: {
  role: WorkspaceRole;
  user: SessionUser;
}) {
  const pathname = usePathname();
  const { startNavigation } = useNavigationProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const actions: ContextualAction[] = getContextualActions(pathname, role, user);

  // Close menu on click outside or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // If no contextual actions apply to this path, don't render anything
  if (actions.length === 0) return null;

  // Split into primary (first 3) and secondary (remainder) for progressive disclosure
  const primaryActions = actions.slice(0, 3);
  const secondaryActions = actions.slice(3);

  return (
    <nav
      aria-label="Contextual task surface"
      className="afyvia-contextual-surface"
    >
      <div className="flex shrink-0 items-center gap-1.5 border-r border-[var(--admin-border)] pr-2 text-xs font-semibold text-[var(--admin-accent-text)]">
        <Compass size={15} className="shrink-0 text-[var(--admin-accent)]" aria-hidden="true" />
        <span className="hidden sm:inline">Tasks</span>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {primaryActions.map((action) => (
          <Link
            key={action.id}
            href={action.href}
            onClick={() => startNavigation(action.href, action.label)}
            className={`afyvia-context-chip ${
              action.variant === "primary" ? "primary" : ""
            }`}
            title={action.description}
          >
            <WorkspaceIcon name={action.icon} size={14} />
            <span>{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Rendered outside the overflow-x-auto row so the dropdown is never clipped */}
      {secondaryActions.length > 0 && (
        <div ref={menuRef} className="relative inline-block shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="afyvia-context-chip subtle"
          >
            <span>More</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-150 ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {menuOpen && (
            <div className="afyvia-context-dropdown" role="menu">
              {secondaryActions.map((action) => (
                <Link
                  key={action.id}
                  href={action.href}
                  role="menuitem"
                  onClick={() => {
                    startNavigation(action.href, action.label);
                    setMenuOpen(false);
                  }}
                  className="afyvia-context-dropdown-item"
                >
                  <WorkspaceIcon name={action.icon} size={16} className="mt-0.5 shrink-0 text-[var(--admin-accent-text)]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold leading-snug text-[var(--admin-text)]">
                      {action.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-[var(--admin-text-muted)]">
                      {action.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
