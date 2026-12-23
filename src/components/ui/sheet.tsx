"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon } from "./icons";

/** Slide-in panel on a native <dialog>: focus trap, Escape and inert background come with the platform. */
export function Sheet({ open, onClose, label, side = "right", heading, children, className = "" }: { open: boolean; onClose: () => void; label: string; side?: "right" | "left" | "top" | "filter"; heading?: ReactNode; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null), t = useTranslations("common");
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); else if (!open && d.open) d.close(); }, [open]);
  const s = { right: "", left: "sheet-left", top: "sheet-top", filter: "sheet-filter" }[side];
  return (
    <dialog ref={ref} aria-label={label} className={`sheet ${s} ${className}`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="flex h-full flex-col">
        <div className="flex min-h-16 lg:min-h-20 items-center justify-between gap-4 border-b border-current/15 pr-3 pl-6">
          <div className="font-serif text-title">{heading ?? label}</div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t("close")}><CloseIcon /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
