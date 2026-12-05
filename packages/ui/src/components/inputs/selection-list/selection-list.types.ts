export type SelectionListItem = {
  value: string | number;
  label: string;
  description?: string;
  disabled?: boolean;
};

export interface SelectionListProps {
  items: SelectionListItem[];
  value: Array<string | number>;
  onChange: (next: Array<string | number>) => void;
  multiple?: boolean;
  className?: string;
  emptyMessage?: string;
}
