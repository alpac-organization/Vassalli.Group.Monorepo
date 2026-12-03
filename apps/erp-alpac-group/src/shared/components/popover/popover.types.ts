import type { ReactNode } from "react";

export type PopoverProps = {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Posición y dimensiones del popover cuando no se usa ancla (modo absoluto). */
  className?: string;
  /** Elemento ancla; si se indica, el popover se renderiza en un portal con posición fija. */
  anchor?: HTMLElement | null;
  placement?: "bottom-right" | "bottom-left";
};
