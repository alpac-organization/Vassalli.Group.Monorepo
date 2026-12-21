import { Badges } from "@alpac/design-system";

export function ActiveStatusBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <Badges
      label="Activa"
      color="success"
      className="bg-emerald-100! border! border-emerald-300! text-emerald-800! dark:bg-[#132a22]! dark:border-[#1b3b30]! dark:text-[#4ade80]!"
    />
  ) : (
    <Badges
      label="Inactiva"
      color="gray"
      className="bg-neutral-200! border! border-neutral-300! text-neutral-800! dark:bg-slate-800! dark:border-slate-700! dark:text-slate-400!"
    />
  );
}
