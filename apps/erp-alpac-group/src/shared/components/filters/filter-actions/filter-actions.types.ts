export type FilterActionsProps = {
  onClear: () => void;
  onApply?: () => void;
  applyLabel?: string;
  clearLabel?: string;
  enableShortcuts?: boolean;
  shortcutsDisabled?: boolean;
};
