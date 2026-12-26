import { ReactNode } from "react";
export type ModalVariant =
  | "default"
  | "error"
  | "warning"
  | "success"
  | "info"
  | "form";
export type ModalSize =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "6xl"
  | "7xl"
  | "8xl"
  | "9xl"
  | "full";
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: ModalVariant;
  size?: ModalSize;
  title?: string | ReactNode;
  description?: string | ReactNode;
  children?: ReactNode;
  panelClassName?: string;
  contentClassName?: string;
  closeButtonClassName?: string;
  hideHeader?: boolean;
  /** En móviles (<640px) ocupa el 100% del ancho y alto de la pantalla sin margen externo. */
  mobileFullScreen?: boolean;
  /** Content rendered above the backdrop blur and below the modal panel (e.g. effects). */
  overlay?: ReactNode;
}
export type ModalVariantConfig = {
  icon?: {
    Icon: ReactNode;
    label: string;
  };
  bgClass: string;
  textClass: string;
  borderClass?: string;
  iconTextClass: string;
  hideHeader?: boolean;
};
