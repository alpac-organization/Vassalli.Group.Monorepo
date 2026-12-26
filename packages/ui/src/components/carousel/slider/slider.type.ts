import type { ReactNode } from "react";

export interface SliderItem {
  id: string;
  label?: string;
  icon?: ReactNode;
  content: ReactNode;
}

export interface SliderProps {
  items: SliderItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  showTabs?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  className?: string;
  slideClassName?: string;
}
