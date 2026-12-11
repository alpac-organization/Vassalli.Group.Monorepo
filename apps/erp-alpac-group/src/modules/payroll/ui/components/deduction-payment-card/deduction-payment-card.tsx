import { Badges } from "@alpac/design-system";
import { CurrencyEnum } from "@app/core/enums/currency.enum";
import type { DeductionPaymentsDto } from "@app/modules/payroll/domain/ApiContract/Responses/deduction-responses/get-deduction-payments.response";
import {
  DeductionPaymentOriginEnum,
  getDeductionPaymentOriginLabel,
} from "@app/modules/payroll/domain/enums/deduction-enums/deduction-payment-origin.enum";
import {
  getDeductionPaymentStatusBadgeColor,
  getDeductionPaymentStatusLabel,
} from "@app/modules/payroll/domain/enums/deduction-enums/deduction-payment-status.enum";
import {
  formatCurrency,
  resolveCurrencyCode,
} from "@app/shared/utils/currency.utils";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

const LABEL_CLASS = "text-xs text-slate-400 dark:text-slate-500";
const AMOUNT_CLASS =
  "font-mono text-sm font-semibold text-slate-800 dark:text-slate-100";
const VALUE_CLASS = "text-sm font-medium text-slate-700 dark:text-slate-200";

const formatPaymentDate = (paymentDate?: string | null): string => {
  if (!paymentDate) return "—";
  const date = new Date(paymentDate);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("es-NI", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "America/Managua",
  });
};

const isLiquidationPayment = (payment: DeductionPaymentsDto): boolean =>
  resolveEnumEntry(DeductionPaymentOriginEnum, payment.origin)?.value ===
  DeductionPaymentOriginEnum.Liquidation.value;

interface DeductionPaymentCardProps {
  payment: DeductionPaymentsDto;
}

export function DeductionPaymentCard({
  payment,
}: DeductionPaymentCardProps): React.ReactNode {
  const currencyCode = resolveCurrencyCode(payment.currency);
  const isLiquidation = isLiquidationPayment(payment);

  const periodStart = payment.deduction_details?.start_date;
  const periodEnd = payment.deduction_details?.end_date;

  const hasInstallment =
    payment.installment_number !== null &&
    payment.installment_number !== undefined;
  const hasBalance =
    payment.balance_after_payment !== null &&
    payment.balance_after_payment !== undefined;

  const headerLabel = isLiquidation ? "Pago por liquidación" : "Período de nómina";
  const headerValue = isLiquidation
    ? formatPaymentDate(payment.payment_date)
    : periodStart && periodEnd
      ? `${formatDateToSpanishWords(periodStart)} — ${formatDateToSpanishWords(periodEnd)}`
      : "—";

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 dark:border-neutral-700 dark:bg-[#1e2229]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {headerLabel}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
            {headerValue}
          </p>
        </div>
        <Badges
          label={getDeductionPaymentStatusLabel(payment.status)}
          color="transparent"
          className={getDeductionPaymentStatusBadgeColor(payment.status)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <p className={LABEL_CLASS}>Monto NIO</p>
          <p className={AMOUNT_CLASS}>
            {formatCurrency(payment.amount_paid, "NIO")}
          </p>
        </div>
        <div>
          <p className={LABEL_CLASS}>Monto USD</p>
          <p className={AMOUNT_CLASS}>
            {formatCurrency(payment.amount_paid_in_dollars, "USD")}
          </p>
        </div>
        <div>
          <p className={LABEL_CLASS}>Origen</p>
          <p className={VALUE_CLASS}>
            {getDeductionPaymentOriginLabel(payment.origin)}
          </p>
        </div>
        <div>
          <p className={LABEL_CLASS}>Moneda</p>
          <p className={VALUE_CLASS}>{CurrencyEnum[currencyCode].label}</p>
        </div>
        {hasInstallment && (
          <div>
            <p className={LABEL_CLASS}>Cuota</p>
            <p className={VALUE_CLASS}>N.º {payment.installment_number}</p>
          </div>
        )}
        {hasBalance && (
          <div>
            <p className={LABEL_CLASS}>Saldo después del pago</p>
            <p className={AMOUNT_CLASS}>
              {formatCurrency(payment.balance_after_payment ?? 0, "NIO")}
              {payment.balance_after_payment_in_dollars !== null &&
                payment.balance_after_payment_in_dollars !== undefined && (
                  <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                    {formatCurrency(
                      payment.balance_after_payment_in_dollars,
                      "USD",
                    )}
                  </span>
                )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
