import { Badges } from "@alpac/design-system";
import { ExternalLink, FileText } from "lucide-react";
import type { ReceptionAssignmentShortcutDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";
import { getAssignmentStatusBadgeProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/assignment-page.utils";
import { sectionTitleClassName } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles";

type ReceptionAssignmentsSectionProps = {
  assignments?: ReceptionAssignmentShortcutDto[] | null;
  onSelectAssignment?: (item: ReceptionAssignmentShortcutDto) => void;
};

export function ReceptionAssignmentsSection({
  assignments,
  onSelectAssignment,
}: ReceptionAssignmentsSectionProps) {
  if (!assignments || assignments.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h4 className={sectionTitleClassName}>Otras asignaciones de la recepción</h4>

      <div className="max-h-[185px] overflow-y-auto overflow-x-hidden pr-1 scrollbar-dashboard">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {assignments.map((item, idx) => {
            const statusBadge = getAssignmentStatusBadgeProps(item.status);

            return (
              <button
                type="button"
                key={item.assignment_id || idx}
                onClick={() => onSelectAssignment?.(item)}
                className="group w-full text-left rounded-[20px] border border-slate-200 dark:border-[#314158] bg-white dark:bg-[#232a38] p-3 grid grid-cols-3 items-center gap-2 transition-transform duration-150 active:scale-[0.985] hover:border-slate-300 dark:hover:border-slate-500/60 cursor-pointer"
              >
                <div className="col-span-2 flex flex-col gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <FileText size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400 truncate">
                        {item.po_code || "—"}
                      </p>
                      <p
                        className="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate"
                        title={item.customer_name || undefined}
                      >
                        {item.customer_name || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badges
                      label={statusBadge.label}
                      color="transparent"
                      className={`${statusBadge.className} w-fit!`}
                    />
                  </div>
                </div>

                <div className="col-span-1 flex items-center justify-end gap-1.5">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Abrir
                  </span>
                  <ExternalLink
                    size={15}
                    className="text-blue-600 dark:text-blue-400 transition-transform group-active:translate-x-0.5"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
