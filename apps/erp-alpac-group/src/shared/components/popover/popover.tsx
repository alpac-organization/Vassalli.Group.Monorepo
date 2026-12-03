import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PopoverProps } from "./popover.types";

const baseClassName =
  "w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-neutral-700 dark:bg-[#272b34]";

/**
 * Popover liviano y controlado.
 * - Sin `anchor`: se ancla al contenedor padre (que debe ser `relative`) en modo absoluto.
 * - Con `anchor`: se renderiza en un portal con posición fija (no se recorta por `overflow` del modal).
 * En ambos casos se cierra al hacer clic fuera.
 */
export const Popover = ({ isOpen, onClose, children, className, anchor, placement = "bottom-right" }: PopoverProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; right?: number; left?: number } | null>(null);

  useLayoutEffect(() => {
    if (!isOpen || !anchor) {
      setPosition(null);
      return;
    }

    const update = () => {
      const rect = anchor.getBoundingClientRect();
      const height = contentRef.current?.offsetHeight ?? 160;
      let top = rect.bottom + 4;
      if (top + height > window.innerHeight - 8) {
        top = rect.top - height - 4;
      }
      if (placement === "bottom-left") {
        setPosition({ top, left: rect.left });
      } else {
        setPosition({ top, right: window.innerWidth - rect.right });
      }
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchor, isOpen, placement]);

  if (!isOpen) return null;

  if (anchor) {
    return createPortal(
      <>
        <div className="fixed inset-0 z-[2000] cursor-default" onClick={onClose} aria-hidden />
        <div
          ref={contentRef}
          role="dialog"
          className={`${baseClassName} fixed z-[2001] ${className ?? ""}`}
          style={position ?? { top: 0, left: 0 }}
        >
          {children}
        </div>
      </>,
      document.body,
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-10 cursor-default" onClick={onClose} aria-hidden />
      <div role="dialog" className={`${baseClassName} absolute z-20 ${className ?? ""}`}>
        {children}
      </div>
    </>
  );
};
