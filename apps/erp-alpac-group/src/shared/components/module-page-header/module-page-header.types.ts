import type { ReactNode } from "react";

export type ModulePageHeaderProps = {
  title: string;
  subtitle?: string;
  activeLogo?: string;
  children?: ReactNode;
};
