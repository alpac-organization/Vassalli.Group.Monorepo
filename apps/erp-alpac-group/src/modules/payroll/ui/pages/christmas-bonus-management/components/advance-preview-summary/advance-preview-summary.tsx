import { ChristmasBonusSalaryTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-salary-type.enum";
import type { AdvancePreviewSummaryProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advance-preview-summary/advance-preview-summary.types";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import { CircleAlert } from "lucide-react";

const SummarySkeleton = () => (
  <div
    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    aria-busy="true"
    aria-live="polite"
  >
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="flex flex-col gap-2">
        <span className="h-3 w-24 animate-pulse rounded-md bg-slate-300/80 dark:bg-slate-600/60" />
        <span className="h-4.5 w-32 animate-pulse rounded-md bg-slate-300/80 dark:bg-slate-600/60" />
      </div>
    ))}
  </div>
);

export const AdvancePreviewSummary = ({
  preview,
  isLoading = false,
}: AdvancePreviewSummaryProps) => {
  if (isLoading) return <SummarySkeleton />;
  if (!preview) return null;

  if (!preview.is_eligible) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
      >
        <CircleAlert size={20} className="mt-0.5 shrink-0" />
        <div className="flex flex-col gap-1">
          <span className="text-[15px] font-semibold">
            El colaborador no puede solicitar un adelanto
          </span>
          <span className="text-sm">
            {preview.ineligible_reason?.trim() ||
              "No cumple las condiciones para solicitar un adelanto de aguinaldo."}
          </span>
        </div>
      </div>
    );
  }

  const salaryTypeLabel = preview.salary_type
    ? (ChristmasBonusSalaryTypeEnum[preview.salary_type]?.label ?? preview.salary_type)
    : "—";

  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <SummaryItem label="Ciclo" value={String(preview.period_end_year)} />
      <SummaryItem label="Fecha de corte" value={formatDate(preview.cutoff_date) || "—"} />
      <SummaryItem label="Tipo de salario" value={salaryTypeLabel} />
      <SummaryItem
        label="Salario de referencia"
        value={formatCurrency(preview.reference_salary_nio)}
      />
      <SummaryItem
        label="Días elegibles del ciclo"
        value={String(preview.cycle_eligible_days)}
      />
      <SummaryItem
        label="Aguinaldo bruto acumulado"
        value={formatCurrency(preview.gross_entitlement_nio)}
      />
      <SummaryItem
        label="Adelantos pagados"
        value={formatCurrency(preview.advances_paid_nio)}
      />
      <SummaryItem
        label="Pensión alimenticia"
        value={formatCurrency(preview.child_support_withholding_nio)}
      />
      <SummaryItem
        label="Tasa de cambio (C$ por US$)"
        value={preview.exchange_rate_nio_per_usd.toFixed(4)}
      />
      <SummaryItem
        label="Tope disponible (C$)"
        value={formatCurrency(preview.available_cap_nio)}
        highlight
      />
      <SummaryItem
        label="Tope disponible (US$)"
        value={formatCurrency(preview.available_cap_usd, "USD")}
        highlight
      />
    </dl>
  );
};
