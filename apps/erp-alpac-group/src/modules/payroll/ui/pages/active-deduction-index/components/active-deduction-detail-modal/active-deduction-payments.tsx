import { Alert, Button, Spinner } from "@alpac/design-system";
import type { GetDeductionPaymentsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/deduction-responses/get-deduction-payments.response";
import { DeductionPaymentCard } from "@app/modules/payroll/ui/components/deduction-payment-card/deduction-payment-card";
import { ArrowLeftIcon, Receipt } from "lucide-react";

const EMPTY_STATE_CONTAINER_CLASS =
  "flex flex-col items-center justify-center px-4 py-10 text-center";

const EMPTY_STATE_TEXT_CLASS =
  "max-w-xs text-center text-sm leading-relaxed text-slate-500 dark:text-slate-400";

const LOADING_STATE_TEXT_CLASS =
  "mt-3 max-w-[17rem] text-center text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:max-w-xs";

type ActiveDeductionPaymentsProps = {
  payments: GetDeductionPaymentsResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  onBack: () => void;
};

export function ActiveDeductionPayments({
  payments,
  isLoading,
  isError,
  onBack,
}: ActiveDeductionPaymentsProps) {
  const paymentItems = payments?.data ?? [];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          icon={<ArrowLeftIcon className="h-4 w-4" />}
          onClick={onBack}
          label="Volver"
        />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Pagos realizados ({paymentItems.length})
        </p>
      </div>

      {isLoading ? (
        <div className={EMPTY_STATE_CONTAINER_CLASS}>
          <Spinner
            size="medium"
            className="text-blue-600 dark:text-blue-400"
          />
          <p className={LOADING_STATE_TEXT_CLASS}>Cargando pagos...</p>
        </div>
      ) : isError ? (
        <Alert
          type="error"
          title="Error"
          message="No se pudo obtener el historial de pagos."
        />
      ) : paymentItems.length === 0 ? (
        <div className={EMPTY_STATE_CONTAINER_CLASS}>
          <Receipt className="mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className={EMPTY_STATE_TEXT_CLASS}>
            No hay pagos registrados para esta deducción.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {paymentItems.map((payment) => (
            <DeductionPaymentCard key={payment.payment_id} payment={payment} />
          ))}
        </div>
      )}
    </div>
  );
}
