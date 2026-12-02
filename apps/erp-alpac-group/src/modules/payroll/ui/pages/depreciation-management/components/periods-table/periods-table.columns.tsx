import {
  Badges,
  ContextMenu,
  type ContextMenuItem,
  type TableColumn,
} from "@alpac/design-system";
import type { DepreciationPeriodResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-period.response";
import { DepreciationPeriodStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import {
  contextMenuButtonClassName,
  PERIOD_STATUS_BADGE_CLASS,
  PERIOD_STATUS_LABEL,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import {
  formatNio,
  formatPeriodLabel,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";
import type { PeriodTableActions } from "@app/modules/payroll/ui/pages/depreciation-management/components/periods-table/periods-table.types";

export const periodsTableColumns = ({
  onViewDetail,
  onClosePeriod,
}: PeriodTableActions): TableColumn<DepreciationPeriodResponse>[] => [
  {
    key: "period",
    label: "Período",
    render: (row) => formatPeriodLabel(row.year, row.month),
  },
  {
    key: "branch_name",
    label: "Sucursal",
    render: (row) => row.branch_name?.trim() || "—",
  },
  {
    key: "status",
    label: "Estado",
    render: (row) => (
      <Badges
        label={PERIOD_STATUS_LABEL[row.status] ?? row.status}
        color="transparent"
        className={PERIOD_STATUS_BADGE_CLASS[row.status]}
      />
    ),
  },
  {
    key: "total_payments_count",
    label: "Total de pagos",
    render: (row) => String(row.total_payments_count),
  },
  {
    key: "pending_payments_count",
    label: "Pendientes",
    render: (row) => String(row.pending_payments_count),
  },
  {
    key: "approved_payments_count",
    label: "Aprobados",
    render: (row) => String(row.approved_payments_count),
  },
  {
    key: "paid_payments_count",
    label: "Pagados",
    render: (row) => String(row.paid_payments_count),
  },
  {
    key: "total_net_amount",
    label: "Total neto",
    render: (row) => formatNio(row.total_net_amount),
  },
  {
    key: "closed_by_name",
    label: "Cerrado por",
    render: (row) => row.closed_by_name?.trim() || "—",
  },
  {
    key: "actions",
    label: "Acciones",
    render: (row) => {
      const items: ContextMenuItem[] = [
        { label: "Ver detalle", onClick: () => onViewDetail(row) },
      ];

      if (row.status === DepreciationPeriodStatusEnum.OPEN) {
        items.push({ label: "Cerrar período", onClick: () => onClosePeriod(row) });
      }

      return (
        <ContextMenu items={items} triggerClassName={contextMenuButtonClassName} />
      );
    },
  },
];
