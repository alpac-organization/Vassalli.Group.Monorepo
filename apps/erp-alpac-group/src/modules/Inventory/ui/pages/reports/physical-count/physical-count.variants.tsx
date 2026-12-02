import { Pencil, Printer, Trash2 } from "lucide-react";
import { Badges, Button } from "@alpac/design-system";

import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";

import type { TableColumn } from "@alpac/design-system";
import type { PhysicalCountListItem } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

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

export const GetPhysicalCountsColumnsToTable = function ({
   onEdit,
   onDelete,
   onPrint,
   isPrintingId = null,
   canDelete = false,
}: {
   onEdit?: (item: PhysicalCountListItem) => void;
   onDelete?: (item: PhysicalCountListItem) => void;
   onPrint?: (item: PhysicalCountListItem) => void;
   isPrintingId?: string | null;
   canDelete?: boolean;
} = {}): TableColumn<PhysicalCountListItem>[] {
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
            const status =
               resolveEnumEntry(PhysicalCountStatus, item.status) ?? PhysicalCountStatus.Draft;

            return (
               <Badges
                  color="info"
                  className={status.colorBadge}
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
      {
         key: "actions",
         label: "Acciones",
         render(item) {
            const isCompleted =
               resolveEnumEntry(PhysicalCountStatus, item.status)?.value ===
               PhysicalCountStatus.Completed.value;

            return (
               <div className="flex items-center justify-end gap-1">
                  {isCompleted ? (
                     <Button
                        type="button"
                        size="small"
                        icon={<Printer size={15} />}
                        ariaLabel="Imprimir"
                        tooltip="Imprimir"
                        className="h-8! w-8! rounded-full! p-0!"
                        isLoading={isPrintingId === item.physical_count_id}
                        disabled={isPrintingId === item.physical_count_id}
                        onClick={() => onPrint?.(item)}
                     />
                  ) : (
                     <>
                        <Button
                           type="button"
                           size="small"
                           icon={<Pencil size={15} />}
                           ariaLabel="Editar"
                           tooltip="Editar"
                           className="h-8! w-8! rounded-full! p-0!"
                           onClick={() => onEdit?.(item)}
                        />
                        {canDelete && (
                           <Button
                              type="button"
                              size="small"
                              icon={<Trash2 size={15} className="text-red-600 dark:text-red-400" />}
                              ariaLabel="Eliminar"
                              tooltip="Eliminar"
                              className="h-8! w-8! rounded-full! p-0!"
                              onClick={() => onDelete?.(item)}
                           />
                        )}
                     </>
                  )}
               </div>
            );
         },
      },
   ];
};
