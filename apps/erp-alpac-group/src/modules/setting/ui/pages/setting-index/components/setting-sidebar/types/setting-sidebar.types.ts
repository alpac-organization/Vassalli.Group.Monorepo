import type { LucideIcon } from "lucide-react";

export interface SettingSidebarMenuItem {
  id: string;
  label: string;
  description?: string;
  icon: LucideIcon;
}

export interface SettingSidebarProps {
  items: SettingSidebarMenuItem[];
  selectedItemId: string;
  onSelectItem: (itemId: string) => void;
}

export interface SettingSidebarItemProps {
  item: SettingSidebarMenuItem;
  isSelectedItem: boolean;
  onSelectItem: (itemId: string) => void;
}
