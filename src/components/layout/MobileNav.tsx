"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

// The <md drawer for AppHeader's nav links (docs/hold/24-responsive-design-plan.md).
// AppHeader stays a Server Component (it fetches the session + level list), so
// this client component only owns the open/closed toggle — the actual link
// markup is passed in as `children`, pre-rendered server-side same as the
// desktop nav.
export function MobileNav({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // docs/62-audit-auth-account.md: no Escape-to-close or click-outside-to-close
  // — only re-clicking the hamburger or clicking a link/button inside it
  // closed the drawer. Mirrors LogoutButton.tsx's dialog (Escape closes +
  // refocuses the trigger); there's no full-screen backdrop here to catch an
  // outside click against, so that half instead listens on window and checks
  // whether the click landed inside this container.
  useEffect(() => {
    if (!open) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    function handlePointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }

    window.addEventListener("keydown", handleKey);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-20 border-b border-border bg-surface px-6 py-4 shadow-lg">
          {/* Closes on any click inside — link navigation or the logout
              button both make sense to close the drawer for. */}
          <div className="flex flex-col items-start gap-3" onClick={() => setOpen(false)}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
