import { Badges } from "@alpac/design-system";

import { PhysicalCountStatus } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

import type { TableColumn } from "@alpac/design-system";
import type { PhysicalCountListItem, PhysicalCountStatusEnum } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const StatusConfig: Record<PhysicalCountStatusEnum, { label: string; className: string }> = {
   [PhysicalCountStatus.Draft]: {
      label: "Borrador",
      className: "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-800",
   },
   [PhysicalCountStatus.InProgress]: {
      label: "En proceso",
      className: "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
   },
   [PhysicalCountStatus.Completed]: {
      label: "Completado",
      className: "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
   },
   [PhysicalCountStatus.Cancelled]: {
      label: "Cancelado",
      className: "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
   },
};

const formatDate = (value: string | null): string => {
   if (!value) return "—";

   const date = new Date(value);
   if (Number.isNaN(date.getTime())) return "—";

   return date.toLocaleString("es-NI", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
   });
};

export const GetPhysicalCountsColumnsToTable = function (): TableColumn<PhysicalCountListItem>[] {
   return [
      {
         key: "physical_count_id",
         label: "N.º",
         render(item) {
            return <span>{item.physical_count_id.slice(0, 8).toUpperCase()}</span>;
         },
      },
      {
         key: "status",
         label: "Estado",
         render(item) {
            const status = StatusConfig[item.status] ?? StatusConfig[PhysicalCountStatus.Draft];

            return (
               <Badges
                  color="info"
                  className={status.className}
                  label={status.label}
               />
            );
         },
      },
      {
         key: "notes",
         label: "Observaciones",
         render(item) {
            return <span>{item.notes || "—"}</span>;
         },
      },
      {
         key: "created_at",
         label: "Fecha de creación",
         render(item) {
            return <span>{formatDate(item.created_at)}</span>;
         },
      },
      {
         key: "created_by_name",
         label: "Creado por",
         render(item) {
            return <span>{item.created_by_name || "—"}</span>;
         },
      },
      {
         key: "completed_at",
         label: "Fecha de finalización",
         render(item) {
            return <span>{formatDate(item.completed_at)}</span>;
         },
      },
      {
         key: "total_lines",
         label: "Total de líneas",
         render(item) {
            return <span>{item.total_lines}</span>;
         },
      },
   ];
};
