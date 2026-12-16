import type { FormEvent, ReactNode } from "react";

export type FilterBarItem = {
   id: string;
   content: ReactNode;
   /** Label displayed in the active-filter chip when this filter is inside "Más filtros" and has a value */
   activeLabel?: string | null;
   /** Optional handler to clear just this single filter from its active chip */
   onClear?: () => void;
};

export type FilterBarProps = {
   /** Ordered list of filter controls. First `maxInlineFilters` (4) stay inline; any extras move into the "Más filtros" modal. */
   items: FilterBarItem[];
   /** Form submit handler (called from inline form submit and modal "Aplicar filtros" button). Return `false` to keep the modal open on validation error. */
   onSubmit: (event?: FormEvent<HTMLFormElement>) => boolean | void;
   /** Clears all filters (inline + advanced). */
   onClear: () => void;
   /** Optional handler to clear only the advanced filters shown inside the modal. */
   onClearAdvanced?: () => void;
   /** Optional validation error shown under the bar / inside the modal (e.g. invalid date range). */
   error?: string | null;
   /** Optional section header title rendered on the left, with "Más filtros" aligned to the right. */
   headerTitle?: string;
   /** Optional section header subtitle. */
   headerSubtitle?: string;
   /** Title for the advanced filters modal. Defaults to "Más filtros". */
   modalTitle?: string;
   /** Description for the advanced filters modal. */
   modalDescription?: string;
   applyLabel?: string;
   clearLabel?: string;
   enableShortcuts?: boolean;
   shortcutsDisabled?: boolean;
   /** Max inline filter columns before overflowing into the modal. Default: 4 (so 4 filters + 2 action buttons = 6 columns max). */
   maxInlineFilters?: number;
};
