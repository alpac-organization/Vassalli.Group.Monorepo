import type { SkippedGroup } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-settlement.utils";
import { CircleAlert } from "lucide-react";

type SkippedGroupsProps = {
  groups: SkippedGroup[];
};

export const SkippedGroups = ({ groups }: SkippedGroupsProps) => {
  if (groups.length === 0) return null;

  return (
    <section className="flex flex-col gap-2" aria-label="Elementos omitidos">
      <h4 className="text-[16px]! font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-300">
        Omitidos
      </h4>
      <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
        {groups.map((group) => (
          <li
            key={group.key}
            className="flex items-start gap-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm font-semibold">
                {group.reason} ({group.names.length})
              </span>
              <span className="text-xs wrap-break-word">
                {group.names.join(", ")}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
