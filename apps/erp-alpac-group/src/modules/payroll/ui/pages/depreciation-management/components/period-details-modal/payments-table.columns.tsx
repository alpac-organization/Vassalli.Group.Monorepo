import { Badges, Checkbox, type TableColumn } from "@alpac/design-system";
import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";
import {
  MUTED_BADGE_CLASS,
  PAYMENT_STATUS_BADGE_CLASS,
  PAYMENT_STATUS_LABEL,
  WARNING_BADGE_CLASS,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import { formatNio } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";
import type { PaymentsTableSelection } from "@app/modules/payroll/ui/pages/depreciation-management/components/period-details-modal/period-details-modal.types";

export const paymentsTableColumns = ({
  isSelectable,
  isSelected,
  onToggle,
}: PaymentsTableSelection): TableColumn<DepreciationPaymentResponse>[] => [
  {
    key: "select",
    label: "",
    render: (row) => {
      const paymentId = row.depreciation_payment_id;

      if (!paymentId || !isSelectable(paymentId)) {
        return <span className="block w-5" aria-hidden="true" />;
      }

      return (
        <Checkbox
          aria-label={`Seleccionar pago de ${row.collaborator_full_name}`}
          checked={isSelected(paymentId)}
          onChange={() => onToggle(paymentId)}
        />
      );
    },
  },
  {
    key: "collaborator_full_name",
    label: "Colaborador",
    render: (row) => (
      <div className="flex min-w-0 flex-col">
        <span className="truncate">{row.collaborator_full_name?.trim() || "—"}</span>
        <small className="text-slate-500 dark:text-slate-400">
          {row.collaborator_code || "—"}
        </small>
      </div>
    ),
  },
  {
    key: "days",
    label: "Días (elegibles/base)",
    render: (row) => `${row.eligible_days}/${row.base_days}`,
  },
  { key: "deducted_days", label: "Días deducidos" },
  {
    key: "gross_amount",
    label: "Bruto",
    render: (row) => formatNio(row.gross_amount),
  },
  {
    key: "deduction_amount",
    label: "Deducción",
    render: (row) => formatNio(row.deduction_amount),
  },
  {
    key: "net_amount",
    label: "Neto",
    render: (row) => formatNio(row.net_amount),
  },
  {
    key: "status",
    label: "Estado",
    render: (row) => (
      <div className="flex flex-wrap items-center gap-1">
        {row.depreciation_payment_id ? (
          <Badges
            label={PAYMENT_STATUS_LABEL[row.status] ?? row.status}
            color="transparent"
            className={PAYMENT_STATUS_BADGE_CLASS[row.status]}
          />
        ) : (
          <Badges label="Sin generar" color="transparent" className={MUTED_BADGE_CLASS} />
        )}
        {row.is_outdated && (
          <Badges
            label="Desactualizado"
            color="transparent"
            className={WARNING_BADGE_CLASS}
          />
        )}
      </div>
    ),
  },
];
