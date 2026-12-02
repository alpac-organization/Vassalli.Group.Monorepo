import { DataTable, type TableColumn } from "@alpac/design-system";
import type {
  LiquidationDetailDto,
  LiquidationDetailLineDto,
} from "@app/modules/payroll/domain/ApiContract/Responses/liquidation-responses/get-liquidations.response";
import { procesoBajaSectionTitleClassName } from "@app/modules/payroll/ui/pages/termination-process/utils/termination-process.constants";
import { getLiquidationStatusLabel } from "@app/modules/payroll/ui/pages/termination-process/utils/termination-process.labels";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import { CalendarIcon } from "lucide-react";

const showDate = (value?: string | null) => (value ? formatDate(value) : "—");

const formatAmountWithUsd = (amount?: number, usdAmount?: number) => {
  const nio = formatCurrency(amount ?? 0);
  if (usdAmount == null) return nio;
  return `${nio} (${formatCurrency(usdAmount, "USD")})`;
};

const formatRatePercent = (rate?: number) => {
  if (rate == null) return "";
  return ` (${(rate * 100).toFixed(1)}%)`;
};

const LIQUIDATION_LINE_COLUMNS: TableColumn<LiquidationDetailLineDto>[] = [
  {
    key: "concept",
    label: "Concepto",
    render: (line) => line.description || line.concept || "—",
  },
  {
    key: "quantity",
    label: "Cantidad",
    render: (line) => String(line.quantity),
  },
  {
    key: "amount",
    label: "Monto",
    render: (line) => formatCurrency(line.amount),
  },
];

type LiquidationDetailSectionsProps = {
  detail: LiquidationDetailDto;
};

export const LiquidationDetailSections = ({ detail }: LiquidationDetailSectionsProps) => {
  const lines = detail.details ?? [];

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3">
        <h4 className={procesoBajaSectionTitleClassName}>Información general</h4>
        <div className="grid grid-cols-1 gap-4 p-1 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="Colaborador" value={detail.collaborator_name?.trim() || "—"} />
          <DetailField label="Estado" value={getLiquidationStatusLabel(detail.status)} />
          <DetailField
            label="Bruto"
            value={formatAmountWithUsd(detail.gross_total, detail.gross_total_in_dollars)}
          />
          <DetailField
            label="Deducciones"
            value={formatAmountWithUsd(
              detail.deductions_total,
              detail.deductions_total_in_dollars,
            )}
          />
          <DetailField
            label="Neto"
            value={formatAmountWithUsd(detail.net_total, detail.net_total_in_dollars)}
          />
          {detail.exchange_rate != null && detail.exchange_rate > 0 && (
            <DetailField label="Tipo de cambio" value={detail.exchange_rate.toFixed(4)} />
          )}
          <DetailField
            label="Fecha de ingreso"
            value={showDate(detail.entry_date)}
            icon={<CalendarIcon size={18} />}
          />
          <DetailField
            label="Fecha de egreso"
            value={showDate(detail.departure_date)}
            icon={<CalendarIcon size={18} />}
          />
          <DetailField
            label="Fecha límite de pago"
            value={showDate(detail.payment_due_date)}
            icon={<CalendarIcon size={18} />}
          />
          <DetailField
            label="Calculada"
            value={showDate(detail.calculated_at)}
            icon={<CalendarIcon size={18} />}
          />
          {detail.approved_at && (
            <DetailField
              label="Aprobada"
              value={showDate(detail.approved_at)}
              icon={<CalendarIcon size={18} />}
            />
          )}
          {detail.paid_at && (
            <DetailField
              label="Pagada"
              value={showDate(detail.paid_at)}
              icon={<CalendarIcon size={18} />}
            />
          )}
          {detail.cancellation_reason?.trim() && (
            <DetailField label="Motivo de cancelación" value={detail.cancellation_reason} />
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className={procesoBajaSectionTitleClassName}>Aportes patronales (informativo)</h4>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            No se descuentan del neto a recibir
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 p-1 sm:grid-cols-2">
          <DetailField
            label={`INSS Patronal${formatRatePercent(detail.inss_patronal_rate)}`}
            value={formatAmountWithUsd(
              detail.inss_patronal,
              detail.inss_patronal_in_dollars,
            )}
          />
          <DetailField
            label={`INATEC${formatRatePercent(detail.inatec_rate)}`}
            value={formatAmountWithUsd(detail.inatec, detail.inatec_in_dollars)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h4 className={procesoBajaSectionTitleClassName}>Desglose</h4>
        <DataTable<LiquidationDetailLineDto>
          data={lines}
          columns={LIQUIDATION_LINE_COLUMNS}
          getRowKey={(line) => line.detail_id}
          maxHeight="none"
        />
      </section>
    </div>
  );
};
