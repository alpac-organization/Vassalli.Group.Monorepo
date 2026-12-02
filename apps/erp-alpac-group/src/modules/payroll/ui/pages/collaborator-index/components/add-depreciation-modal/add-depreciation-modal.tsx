import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { CurrencyCodeOptions } from "@app/core/enums/currency.enum";
import { formatAmount } from "@app/shared/utils/number.utils";

import type {
  AddDepreciationModalProps,
  DepreciationFormFields,
} from "@app/modules/payroll/ui/pages/collaborator-index/components/add-depreciation-modal/add-depreciation-modal.types";

const inputClassName =
  "w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";

const parseAmount = (value: string): number =>
  parseFloat(value.replace(/,/g, "")) || 0;

export const AddDepreciationModal = (
  props: AddDepreciationModalProps,
): React.ReactNode => {
  const { isOpen, initialValues, onClose, onSubmit } = props;

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<DepreciationFormFields>({
    mode: "onChange",
    defaultValues: { amount: "", currency: "NIO" },
  });

  const initialAmount = initialValues?.depreciation_monthly_amount;
  const initialCurrency = initialValues?.depreciation_currency;

  useEffect(() => {
    if (!isOpen) return;

    reset({
      amount: initialAmount !== undefined ? String(initialAmount) : "",
      currency: initialCurrency ?? "NIO",
    });
  }, [isOpen, initialAmount, initialCurrency, reset]);

  const handleSave = (data: DepreciationFormFields) => {
    onSubmit({
      depreciation_monthly_amount: Number(parseAmount(data.amount).toFixed(2)),
      depreciation_currency: data.currency,
    });
  };

  const { onChange: onAmountChange, ...amountField } = register("amount", {
    required: "El monto de la depreciación es requerido",
    validate: (value) =>
      parseAmount(value) > 0 || "El monto debe ser mayor a 0",
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Depreciación del colaborador"
      variant="form"
      size="2xl"
      description="Ingrese el monto mensual y la moneda de la depreciación"
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            name="currency"
            control={control}
            rules={{ required: "Debe seleccionar una moneda" }}
            render={({ field }) => (
              <Dropdown
                label="Moneda"
                isRequired
                options={CurrencyCodeOptions}
                placeholder="Seleccione..."
                onChange={(value) => field.onChange(value)}
                error={errors.currency?.message}
                value={field.value}
                appearance="dark"
                labelClassName={labelClassName}
                valueClassName={labelClassName}
                className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
              />
            )}
          />

          <InputText
            label="Monto mensual"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            className={inputClassName}
            labelClassName={labelClassName}
            isRequired
            {...amountField}
            error={errors.amount?.message}
            onChange={(evt) => {
              evt.target.value = formatAmount(evt.target.value, 18, 2);
              onAmountChange(evt);
            }}
          />
        </div>

        <div className="border-t border-t-slate-300 dark:border-t-neutral-600 -mx-6"></div>

        <div className="flex min-w-0 flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={onClose}
            className="w-full min-w-0 shrink-0 text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30! sm:w-auto!"
          />
          <Button
            type="button"
            size="giant"
            label="Guardar depreciación"
            disabled={!isValid}
            onClick={handleSubmit(handleSave)}
            className="w-full min-w-0 shrink-0 text-[15px]! rounded-md! bg-alpac-primary-500 text-white! disabled:opacity-60! disabled:cursor-not-allowed! sm:w-auto!"
          />
        </div>
      </div>
    </Modal>
  );
};
