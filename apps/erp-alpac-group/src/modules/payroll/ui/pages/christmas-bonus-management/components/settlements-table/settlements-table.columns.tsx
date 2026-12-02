import { Badges, type TableColumn } from "@alpac/design-system";
import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { ChristmasBonusSettlementStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { ChristmasBonusSettlementTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import {
  getChristmasBonusSettlementStatusBadgeClass,
  getChristmasBonusSettlementTypeBadgeClass,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";

export const settlementsTableColumns = (): TableColumn<ChristmasBonusSettlementDto>[] => [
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
];
