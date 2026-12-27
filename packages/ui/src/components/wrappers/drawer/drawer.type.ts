import type { ReactNode, RefObject, UIEvent } from "react";

export type DrawerSize = "sm" | "md" | "lg";

export type DrawerProps = {
   isOpen: boolean;
   onClose: () => void;
   title?: string;
   description?: string;
   icon?: ReactNode;
   badge?: ReactNode;
   headerActions?: ReactNode;
   subHeader?: ReactNode;
   footer?: ReactNode;
   children: ReactNode;
   position?: "right" | "left";
   size?: DrawerSize;
   panelClassName?: string;
   bodyClassName?: string;
   bodyRef?: RefObject<HTMLDivElement | null>;
   onBodyScroll?: (event: UIEvent<HTMLDivElement>) => void;
};
