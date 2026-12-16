export function isValueMissing(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === "number") return Number.isNaN(value);
  return String(value).trim() === "";
}

export const missingDataInInputClassName =
  "text-slate-400! dark:text-slate-500! not-italic! font-normal! text-[13px]! sm:text-[14px]! leading-snug! tracking-tight!";
