import { useMemo } from "react";
import {
  Badges,
  ContextMenu,
  DataTable,
  type ContextMenuItem,
  type TableColumn,
} from "@alpac/design-system";
import type { GetPermissionPoliciesResponse } from "@app/modules/payroll/domain/ApiContract/Responses/permission-responses/get-permission-policies";
import { getPermissionTypeLabel } from "@app/modules/payroll/domain/enums/permission-enums/permissionType.enum";
import type { PermissionPoliciesTableProps } from "./permission-policies-table.types";
import {
  booleanBadgeColor,
  booleanBadgeLabel,
} from "@app/modules/payroll/ui/pages/permission-policies/components/permission-policies-table/utils/boolean-badge.utils";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export function PermissionPoliciesTable({
  data,
  pagination,
  onUpdate,
  onRequestStatusChange,
}: PermissionPoliciesTableProps) {
  const columns = useMemo<TableColumn<GetPermissionPoliciesResponse>[]>(
    () => [
      {
        key: "permit_application_type",
        label: "Tipo ",
        render: (row) =>
          getPermissionTypeLabel(row.permit_application_type) || "—",
      },
      {
        key: "is_active",
        label: "Estado",
        render: (row) => (
          <Badges
            label={booleanBadgeLabel(row.is_active)}
            color={booleanBadgeColor(row.is_active)}
          />
        ),
      },
      {
        key: "max_amount_days",
        label: "Días máximos",
        render: (row) =>
          row.max_amount_days == null ? "—" : Number(row.max_amount_days),
      },
      {
        key: "min_evidence_count",
        label: "Evidencia mín.",
        render: (row) => row.min_evidence_count ?? "—",
      },
      {
        key: "max_evidence_count",
        label: "Evidencia máx.",
        render: (row) => row.max_evidence_count ?? "—",
      },
      {
        key: "required_approval_steps",
        label: "Pasos de aprobación",
        render: (row) => row.required_approval_steps ?? "—",
      },
      {
        key: "actions",
        label: "Acciones",
        render: (row) => {
          const items: ContextMenuItem[] = [
            {
              label: "Actualizar registro",
              onClick: () => onUpdate(row),
            },
            {
              label: row.is_active ? "Desactivar" : "Activar",
              onClick: () => onRequestStatusChange(row),
            },
          ];

          return (
            <ContextMenu items={items} triggerClassName={contextMenuButton} />
          );
        },
      },
    ],
    [onUpdate, onRequestStatusChange],
  );

  return (
    <DataTable
      title="Políticas de permisos"
      data={data}
      columns={columns}
      pagination={pagination}
      getRowKey={(row) => row.permit_type_policy_id}
    />
  );
}
