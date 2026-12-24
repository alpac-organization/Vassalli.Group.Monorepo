import {
  Badges,
  ContextMenu,
  type ContextMenuItem,
  type TableColumn,
} from "@alpac/design-system";
import { AlertTriangle, Forklift, Users, Warehouse } from "lucide-react";
import type { AssignmentOperationalDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignments";
import {
  canSendAssignmentToUnloading,
  getAssignmentStatusBadgeProps,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/assignment-page.utils";
import { contextMenuButton } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles";

export interface GetAssignmentColumnsProps {
  onViewDetail: (assignment: AssignmentOperationalDto) => void;
  onEdit?: (assignment: AssignmentOperationalDto) => void;
  onDelete: (assignment: AssignmentOperationalDto) => void;
  onSendToUnloading: (assignment: AssignmentOperationalDto) => void;
}

const IconCountPill = ({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: number;
}) => (
  <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
    <span className="font-semibold tabular-nums">{value ?? 0}</span>
    {icon}
    {label && <span>{label}</span>}
  </span>
);

export function getAssignmentColumns({
  onViewDetail,
  onEdit,
  onDelete,
  onSendToUnloading,
}: GetAssignmentColumnsProps): TableColumn<AssignmentOperationalDto>[] {
  return [
    {
      key: "reception",
      label: "PO / Recepción",
      render: (item) => (
        <div className="flex flex-col">
          <span className="text-slate-700 dark:text-slate-200 font-medium">
            {item.po_code || "—"}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {item.reception_code ? `Recepción: ${item.reception_code}` : "Recepción: —"}
          </span>
        </div>
      ),
    },
    {
      key: "document",
      label: "Documento",
      render: (item) => (
        <div className="flex items-center gap-1.5">
          <span className="text-slate-700 dark:text-slate-300">
            {item.document_number || "—"}
          </span>
          {item.is_alerted && (
            <AlertTriangle
              size={14}
              className="text-amber-500 animate-pulse"
              aria-label="Alerta"
            />
          )}
        </div>
      ),
    },
    {
      key: "customer",
      label: "Cliente",
      render: (item) => (
        <span
          className="text-slate-700 dark:text-slate-300 block max-w-[220px] truncate"
          title={item.customer_name ?? undefined}
        >
          {item.customer_name || "—"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Estado",
      render: (item) => {
        const badge = getAssignmentStatusBadgeProps(item.status);
        return (
          <Badges
            label={badge.label}
            color="transparent"
            className={badge.className}
          />
        );
      },
    },
    {
      key: "merchandises",
      label: "Mercaderías asignadas",
      render: (item) => (
        <div className="flex flex-wrap gap-1.5">
          <IconCountPill
            label=""
            value={item.merchandise_with_warehouse_count}
            icon={<Warehouse size={13} />}
          />
          <IconCountPill
            icon={<Users size={13} />}
            label=""
            value={item.merchandise_with_collaborators_count}
          />
          <IconCountPill
            icon={<Forklift size={13} />}
            label=""
            value={item.merchandise_with_equipment_count}
          />
          <IconCountPill label="Totales" value={item.total_merchandise_count} />
        </div>
      ),
    },
    {
      key: "actions",
      label: "Acciones",
      render: (item) => {
        const canSendToUnloading = canSendAssignmentToUnloading(item.status);

        const menuItems: ContextMenuItem[] = [
          {
            label: "Ver detalle",
            onClick: () => onViewDetail(item),
          },
          ...(onEdit
            ? [
                {
                  label: "Editar",
                  onClick: () => onEdit(item),
                },
              ]
            : []),
          ...(canSendToUnloading
            ? [
                {
                  label: "Enviar a descarga",
                  onClick: () => onSendToUnloading(item),
                },
              ]
            : []),
          {
            label: "Eliminar",
            onClick: () => onDelete(item),
          },
        ];

        return (
          <ContextMenu items={menuItems} triggerClassName={contextMenuButton} />
        );
      },
    },
  ];
}
