import {
  Badges,
  ContextMenu,
  type ContextMenuItem,
  type TableColumn,
} from "@alpac/design-system";
import type { ChristmasBonusAdvanceDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-advance.response";
import { ChristmasBonusAdvanceStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import type { AdvancesTableActions } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table.types";
import { getChristmasBonusAdvanceStatusBadgeClass } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const actionsColumn = ({
  canApprove,
  canPay,
  canCancel,
  onViewDetail,
  onApprove,
  onPay,
  onCancel,
}: AdvancesTableActions): TableColumn<ChristmasBonusAdvanceDto> => ({
  key: "actions",
  label: "Acciones",
  render: (row) => {
    const items: ContextMenuItem[] = [
      { label: "Ver detalle", onClick: () => onViewDetail(row) },
    ];

    if (canApprove && row.status === "Pending") {
      items.push({ label: "Aprobar adelanto", onClick: () => onApprove(row) });
    }
    if (canPay && row.status === "Approved") {
      items.push({ label: "Pagar adelanto", onClick: () => onPay(row) });
    }
    if (canCancel && (row.status === "Pending" || row.status === "Approved")) {
      items.push({ label: "Cancelar adelanto", onClick: () => onCancel(row) });
    }

    return <ContextMenu items={items} triggerClassName={contextMenuButton} />;
  },
});

export const advancesTableColumns = (
  actions: AdvancesTableActions,
): TableColumn<ChristmasBonusAdvanceDto>[] => [
  {
    key: "collaborator_fullname",
    label: "Colaborador",
    render: (row) => row.collaborator_fullname?.trim() || "—",
  },
  {
    key: "identification_number",
    label: "Identificación",
    render: (row) => row.identification_number?.trim() || "—",
  },
  {
    key: "branch_name",
    label: "Sucursal",
    render: (row) => row.branch_name?.trim() || "—",
  },
  {
    key: "period_end_year",
    label: "Ciclo",
    render: (row) => row.period_end_year,
  },
  {
    key: "amount",
    label: "Monto",
    render: (row) => formatCurrency(row.amount, row.currency),
  },
  {
    key: "status",
    label: "Estado",
    render: (row) => (
      <Badges
        label={ChristmasBonusAdvanceStatusEnum[row.status]?.label ?? String(row.status)}
        color="transparent"
        className={getChristmasBonusAdvanceStatusBadgeClass(row.status)}
      />
    ),
  },
  {
    key: "requested_at",
    label: "Solicitado",
    render: (row) => formatDate(row.requested_at) || "—",
  },
  {
    key: "approved_at",
    label: "Aprobado",
    render: (row) => formatDate(row.approved_at ?? "") || "—",
  },
  {
    key: "paid_at",
    label: "Pagado",
    render: (row) => formatDate(row.paid_at ?? "") || "—",
  },
  actionsColumn(actions),
];
