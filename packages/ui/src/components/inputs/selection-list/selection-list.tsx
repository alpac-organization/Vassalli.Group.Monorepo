import type { SelectionListProps, SelectionListItem } from "./selection-list.types";

export const SelectionList = ({
  items,
  value,
  onChange,
  multiple = true,
  className,
  emptyMessage = "No hay opciones",
}: SelectionListProps) => {
  const toggle = (item: SelectionListItem) => {
    if (item.disabled) return;

    const isSelected = value.includes(item.value);

    if (!multiple) {
      onChange(isSelected ? [] : [item.value]);
      return;
    }

    onChange(
      isSelected
        ? value.filter((v) => v !== item.value)
        : [...value, item.value],
    );
  };

  if (items.length === 0) {
    return (
      <p className="m-0! py-6 text-center text-sm text-slate-500 dark:text-slate-400">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div
      role={multiple ? "listbox" : "radiogroup"}
      aria-multiselectable={multiple}
      className={`flex flex-col gap-2 overflow-y-auto ${className ?? ""}`}
    >
      {items.map((item) => {
        const selected = value.includes(item.value);
        return (
          <button
            key={String(item.value)}
            type="button"
            role={multiple ? "option" : "radio"}
            aria-selected={selected}
            disabled={item.disabled}
            onClick={() => toggle(item)}
            className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors ${
              selected
                ? "border-alpac-primary-300 bg-alpac-primary-50 dark:border-alpac-primary-700 dark:bg-alpac-primary-900/20"
                : "border-slate-200 hover:bg-slate-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
            } ${item.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                {item.label}
              </span>
              {item.description ? (
                <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                  {item.description}
                </span>
              ) : null}
            </span>
            {selected && (
              <svg
                className="h-4 w-4 shrink-0 text-alpac-primary-600 dark:text-alpac-primary-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
};
