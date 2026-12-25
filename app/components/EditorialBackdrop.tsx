"use client";

import { usePathname } from "next/navigation";

/** Photography belongs to editorial pages only. Operational screens stay on a solid canvas. */
export default function EditorialBackdrop() {
  const pathname = usePathname() ?? "/";
  const editorial =
    ["/", "/about", "/for-pharmacies"].includes(pathname) ||
    pathname.startsWith("/p/");
  if (!editorial) return null;

  return (
    <div className="afyvia-global-backdrop" aria-hidden="true">
      <picture className="afyvia-global-picture">
        <source media="(min-width: 768px)" srcSet="/images/afyvia_bg_pc.webp" />
        <img
          src="/images/afyvia_bg_mobile.jpg"
          alt=""
          className="afyvia-global-image"
          decoding="async"
          loading="lazy"
          fetchPriority="low"
        />
      </picture>
      <div className="afyvia-global-veil" />
    </div>
  );
}
