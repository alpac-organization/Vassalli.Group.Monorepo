import { InputText } from "@alpac/design-system";
import type { CreateIncomeRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/create-income.request";
import { isTotalHoursBusinessValid } from "@app/modules/payroll/ui/pages/nomina/components/incomes/utils/parse-overtime-income-excel";
import { formatNumberWithDecimals } from "@app/shared/utils/string.utils";
import { useFormContext } from "react-hook-form";
import { FORM_INPUT_AUTO_TEXT_CLASS_NAME as inputClassName, FORM_LABEL_CLASS_NAME as labelClassName } from "@app/shared/constants";

export const Overtime = () => {
  const {
    register,
    formState: { errors },
  } = useFormContext<CreateIncomeRequest>();

  const {
    onChange: onAmountHoursChange,
    ...amountHoursField
  } = register("overtime_payload.amount_hours", {
    required: "La cantidad de horas es requerida",
    setValueAs: (value: unknown) => {
      const trimmed = String(value ?? "").trim();
      return trimmed ? parseFloat(trimmed.replace(/,/g, "")) : undefined;
    },
    validate: (value?: number) =>
      (value !== undefined &&
        isTotalHoursBusinessValid(value) &&
        value > 0) ||
      "La cantidad de horas debe ser mayor a 0 y con máximo 2 decimales",
  });

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <InputText
        label="Cantidad de horas"
        type="text"
        inputMode="decimal"
        placeholder="0.00"
        className={inputClassName}
        labelClassName={labelClassName}
        isRequired
        {...amountHoursField}
        error={
          errors.overtime_payload?.amount_hours?.message as string | undefined
        }
        onChange={(evt) => {
          evt.target.value = String(formatNumberWithDecimals(evt.target.value));
          onAmountHoursChange(evt);
        }}
      />
    </div>
  );
};
