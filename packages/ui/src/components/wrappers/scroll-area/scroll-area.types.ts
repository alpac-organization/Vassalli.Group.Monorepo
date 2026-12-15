import type { ReactNode } from "react";

export interface ScrollAreaProps {
   children: ReactNode;
   className?: string;
   contentClassName?: string;
   fadeClassName?: string;
   showHint?: boolean;
   hintLabel?: string;
   scrollStep?: number;
}
