import type { ReactNode } from "react";

export interface AccountMenuItem {
  id?: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
  dividerBefore?: boolean;
  className?: string;
}

export interface AccountMenuProps {
  name: string;
  subtitle?: string;
  email?: string;
  pictureUrl?: string;
  badgeLabel?: string;
  badgeColor?: string;
  items: AccountMenuItem[];
  size?: "sm" | "md";
  triggerClassName?: string;
  menuClassName?: string;
}
