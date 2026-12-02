import {
  Badges,
  Checkbox,
  ContextMenu,
  type ContextMenuItem,
  type TableColumn,
} from "@alpac/design-system";
import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { ChristmasBonusSettlementStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { ChristmasBonusSettlementTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import type { SettlementsTableActions } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table.types";
import {
  getChristmasBonusSettlementStatusBadgeClass,
  getChristmasBonusSettlementTypeBadgeClass,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { isSettlementPayable } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-settlement.utils";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const selectColumn = ({
  isSelected,
  onToggle,
}: SettlementsTableActions): TableColumn<ChristmasBonusSettlementDto> => ({
  key: "select",
  label: "",
  render: (row) =>
    isSettlementPayable(row) ? (
      <Checkbox
        aria-label={`Seleccionar liquidación de ${row.collaborator_fullname}`}
        checked={isSelected(row.id)}
        onChange={() => onToggle(row)}
      />
    ) : null,
});

const actionsColumn = ({
  canPay,
  onPay,
  onViewDetail,
}: SettlementsTableActions): TableColumn<ChristmasBonusSettlementDto> => ({
  key: "actions",
  label: "Acciones",
  render: (row) => {
    const items: ContextMenuItem[] = [
      { label: "Ver detalle", onClick: () => onViewDetail(row) },
    ];

    if (canPay && isSettlementPayable(row)) {
      items.push({ label: "Pagar liquidación", onClick: () => onPay(row) });
    }

    return <ContextMenu items={items} triggerClassName={contextMenuButton} />;
  },
});

export const settlementsTableColumns = (
  actions: SettlementsTableActions,
): TableColumn<ChristmasBonusSettlementDto>[] => [
  ...(actions.canPay ? [selectColumn(actions)] : []),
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
    key: "type",
    label: "Tipo",
    render: (row) => (
      <Badges
        label={ChristmasBonusSettlementTypeEnum[row.type]?.label ?? String(row.type)}
        color="transparent"
        className={getChristmasBonusSettlementTypeBadgeClass(row.type)}
      />
    ),
  },
  {
    key: "reference_salary",
    label: "Salario de referencia",
    render: (row) => formatCurrency(row.reference_salary),
  },
  {
    key: "eligible_days",
    label: "Días elegibles",
    render: (row) => row.eligible_days,
  },
  {
    key: "gross_entitlement",
    label: "Aguinaldo bruto",
    render: (row) => formatCurrency(row.gross_entitlement),
  },
  {
    key: "advances_paid",
    label: "Adelantos",
    render: (row) => formatCurrency(row.advances_paid),
  },
  {
    key: "child_support_withholding",
    label: "Pensión alimenticia",
    render: (row) => formatCurrency(row.child_support_withholding),
  },
  {
    key: "amount_to_pay",
    label: "A pagar",
    render: (row) => formatCurrency(row.amount_to_pay),
  },
  {
    key: "excess_advances_to_recover",
    label: "Exceso a recuperar",
    render: (row) => formatCurrency(row.excess_advances_to_recover),
  },
  {
    key: "status",
    label: "Estado",
    render: (row) => (
      <Badges
        label={ChristmasBonusSettlementStatusEnum[row.status]?.label ?? String(row.status)}
        color="transparent"
        className={getChristmasBonusSettlementStatusBadgeClass(row.status)}
      />
    ),
  },
  {
    key: "cutoff_date",
    label: "Fecha de corte",
    render: (row) => formatDate(row.cutoff_date) || "—",
  },
  {
    key: "paid_at",
    label: "Pagado",
    render: (row) => formatDate(row.paid_at ?? "") || "—",
  },
  actionsColumn(actions),
];
