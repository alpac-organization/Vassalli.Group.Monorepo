import { Badges, ContextMenu } from "@alpac/design-system";

import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";
import { PhysicalCountType } from "@app/modules/Inventory/domain/enums/physical-count-type.enum";
import { contextMenuButton } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles";

import type { ContextMenuItem, TableColumn } from "@alpac/design-system";
import type { PhysicalCountListItem } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const COMPACT_BADGE_CLASS = "whitespace-nowrap text-xs";

const formatDate = (value: string | null): string => {
   if (!value) return "—";

   const date = new Date(value);
   if (Number.isNaN(date.getTime())) return "—";

   return date.toLocaleString("es-NI", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
   });
};

export const GetPhysicalCountsColumnsToTable = function ({
   onEdit,
   onDelete,
   onPrint,
   onExportExcel,
   isPrintingId = null,
   isExportingExcelId = null,
   canDelete = false,
}: {
   onEdit?: (item: PhysicalCountListItem) => void;
   onDelete?: (item: PhysicalCountListItem) => void;
   onPrint?: (item: PhysicalCountListItem) => void;
   onExportExcel?: (item: PhysicalCountListItem) => void;
   isPrintingId?: string | null;
   isExportingExcelId?: string | null;
   canDelete?: boolean;
} = {}): TableColumn<PhysicalCountListItem>[] {
   return [
      {
         key: "physical_count_id",
         label: "Código",
         render(item) {
            return (
               <Badges
                  color="info"
                  className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700 font-mono text-xs whitespace-nowrap"
                  label={item.physical_count_id.slice(0, 8).toUpperCase()}
               />
            );
         },
      },
      {
         key: "count_type",
         label: "Tipo",
         render(item) {
            const typeMeta =
               resolveEnumEntry(PhysicalCountType, item.count_type) ??
               PhysicalCountType.Routine;

            return (
               <Badges
                  color="info"
                  className={`${typeMeta.colorBadge} whitespace-nowrap`}
                  label={typeMeta.label}
               />
            );
         },
      },
      {
         key: "status",
         label: "Estado",
         render(item) {
            const status =
               resolveEnumEntry(PhysicalCountStatus, item.status) ?? PhysicalCountStatus.Draft;

            return (
               <Badges
                  color="info"
                  className={`${status.colorBadge} whitespace-nowrap`}
                  label={status.label}
               />
            );
         },
      },
      {
         key: "notes",
         label: "Observaciones",
         render(item) {
            const text = item.notes?.trim();
            return text ? (
               <span className="block max-w-[16rem] whitespace-normal text-sm text-slate-700 [overflow-wrap:anywhere] dark:text-slate-200">
                  {text}
               </span>
            ) : (
               <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
            );
         },
      },
      {
         key: "created_by_name",
         label: "Creado por",
         render(item) {
            return (
               <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {item.created_by_name || "—"}
               </span>
            );
         },
      },
      {
         key: "created_at",
         label: "Fecha de creación",
         render(item) {
            return (
               <span className="whitespace-nowrap text-sm tabular-nums text-slate-600 dark:text-slate-300">
                  {formatDate(item.created_at)}
               </span>
            );
         },
      },
      {
         key: "completed_at",
         label: "Finalización",
         render(item) {
            return (
               <span className="whitespace-nowrap text-sm tabular-nums text-slate-600 dark:text-slate-300">
                  {formatDate(item.completed_at)}
               </span>
            );
         },
      },
      {
         key: "total_lines",
         label: "Líneas",
         render(item) {
            return (
               <Badges
                  color="info"
                  className={`${COMPACT_BADGE_CLASS} bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800 tabular-nums`}
                  label={`${item.total_lines} ${item.total_lines === 1 ? "línea" : "líneas"}`}
               />
            );
         },
      },
      {
         key: "actions",
         label: "Acciones",
         render(item) {
            const statusEntry = resolveEnumEntry(PhysicalCountStatus, item.status);
            const isCompleted = statusEntry?.value === PhysicalCountStatus.Completed.value;
            const isCancelled = statusEntry?.value === PhysicalCountStatus.Cancelled.value;
            const isPrinting = isPrintingId === item.physical_count_id;
            const isExportingExcel = isExportingExcelId === item.physical_count_id;

            const items: ContextMenuItem[] = [
               {
                  label: isCompleted || isCancelled ? "Ver detalle" : "Continuar conteo",
                  onClick: () => onEdit?.(item),
               },
            ];

            if (isCompleted && onPrint) {
               items.push({
                  label: isPrinting ? "Generando PDF..." : "Imprimir PDF",
                  onClick: () => {
                     if (!isPrinting) onPrint(item);
                  },
               });
            }

            if (isCompleted && onExportExcel) {
               items.push({
                  label: isExportingExcel ? "Generando Excel..." : "Exportar Excel",
                  onClick: () => {
                     if (!isExportingExcel) onExportExcel(item);
                  },
               });
            }

            if (!isCompleted && !isCancelled && canDelete && onDelete) {
               items.push({
                  label: "Eliminar levantamiento",
                  onClick: () => onDelete(item),
               });
            }

            return (
               <ContextMenu
                  triggerClassName={contextMenuButton}
                  items={items}
                  openUpOnMobile
               />
            );
         },
      },
   ];
};
