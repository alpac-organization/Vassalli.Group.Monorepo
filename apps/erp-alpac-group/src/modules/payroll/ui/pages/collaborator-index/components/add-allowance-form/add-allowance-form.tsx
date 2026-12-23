import { useCallback, useEffect, useMemo } from "react"
import { Button, Checkbox, Dropdown, InputText } from "@alpac/design-system"
import { useIncomes } from "@app/modules/payroll/ui/hooks/incomes/useIncomes"
import { useUserStore } from "@app/shared/stores/useUserStore"
import { AllowanceCodeEnum } from "@app/modules/payroll/domain/enums/allowance-enums/allowance.enum"
import { CurrencyCodeOptions, type CurrencyCode } from "@app/core/enums/currency.enum"
import { formatAmount } from "@app/shared/utils/number.utils"
import { Controller, useForm, useFieldArray } from "react-hook-form"

import type { IncomesTypesResponse } from "@app/modules/payroll/domain/ApiContract/Responses/incomes-responses/incomes-types.response"
import type { AddAllowanceFormProps, Allowances, AllowanceTypeOption } from "./add-allowance-form.types";

export const AddAllowanceForm = ({
   initialValues,
   submitLabel = "Agregar Viáticos",
   allowEmpty = false,
   isSubmitting = false,
   onSubmit,
   onCancel,
}: AddAllowanceFormProps) => {

   const { companyId } = useUserStore();

   const normalizedInitialValues = useMemo(
      () =>
         (initialValues ?? []).map((item) => ({
            type_income_id: item.type_income_id,
            income_amount: Number(item.income_amount),
            currency: (item.currency ?? "NIO") as CurrencyCode,
         })),
      [initialValues],
   );

   const {
      control, register, handleSubmit, reset,
      formState: { errors, isDirty, isValid }
   } = useForm<Allowances>({
      mode: "onChange",
      defaultValues: {
         allowances: normalizedInitialValues
      }
   });

   useEffect(() => {
      reset({ allowances: normalizedInitialValues });
   }, [normalizedInitialValues, reset]);

   const { fields, append, remove } = useFieldArray({
      control,
      name: "allowances"
   });

   const ALLOWANCE_CODES = [
      AllowanceCodeEnum.ALW_MEAL,
      AllowanceCodeEnum.ALW_HOUSING,
      AllowanceCodeEnum.ALW_TRANSPORT,
      AllowanceCodeEnum.ALW_TRANSPORT_FIXED
   ] as AllowanceCodeEnum[];

   const { GetIncomeTypes } = useIncomes({ incomesTypesPayload: { company_id: companyId! } })

   const { data: incomeTypesData, isLoading: isLoadingIncomeTypes } = GetIncomeTypes;

   const incomeTypeOptions = useMemo(() => {
      if (!incomeTypesData || !Array.isArray(incomeTypesData)) {
         return [];
      }

      return incomeTypesData.reduce((accumulate: AllowanceTypeOption[], item: IncomesTypesResponse) => {
         if (ALLOWANCE_CODES.includes(item.income_code as AllowanceCodeEnum)) {
            accumulate.push({
               id: item.type_income_id,
               code: item.income_code,
               label: item.income_title,
            })
         }
         return accumulate;
      }, [] as AllowanceTypeOption[]);
   }, [incomeTypesData]);

   const handleSubmitAllowance = useCallback((data: Allowances) => {
      onSubmit(data);
   }, [onSubmit]);

   return (
      <div className="flex flex-col gap-4">

         <div className="flex flex-wrap flex-row gap-4">
            {isLoadingIncomeTypes ? (
               Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                     <div className="w-[18px] h-[18px] rounded-[4px] bg-slate-200 dark:bg-slate-700 animate-pulse"></div>
                     <div className="w-20 h-3.5 rounded-md bg-slate-200 dark:bg-slate-700 animate-pulse"></div>
                  </div>
               ))
            ) : (
               incomeTypeOptions?.map((incomeType) => {

                  const fieldIndex = fields.findIndex((field) => field.type_income_id === incomeType.id);

                  const isChecked = fieldIndex !== -1;

                  return (
                     <Checkbox
                        key={incomeType.code}
                        label={incomeType.label}
                        value={incomeType.id}
                        checked={isChecked}
                        onChange={(e) => {
                           if (e.target.checked) {
                              append({
                                 type_income_id: incomeType.id,
                                 income_amount: 0,
                                 currency: "NIO",
                              })
                           } else {
                              remove(fieldIndex);
                           }
                        }}
                     />
                  )
               })
            )}
         </div>

         {/* meal, housing and transportation allowance inputs */}
         {
            fields.map((field, index) => {

               const option = incomeTypeOptions.find(opt => opt.id === field.type_income_id);
               const label = option?.label;
               const isFixedTransport = option?.code === AllowanceCodeEnum.ALW_TRANSPORT_FIXED;

               return (
                  <div
                     key={field.id}
                     className={`grid grid-cols-1 gap-4 ${isFixedTransport ? "sm:grid-cols-3" : ""}`}
                  >
                     {isFixedTransport && (
                        <Controller
                           name={`allowances.${index}.currency`}
                           control={control}
                           render={({ field: currencyField }) => (
                              <Dropdown
                                 label="Moneda"
                                 options={CurrencyCodeOptions}
                                 placeholder="Seleccione..."
                                 value={currencyField.value ?? "NIO"}
                                 onChange={(value) => currencyField.onChange(value)}
                                 appearance="dark"
                                 labelClassName="text-black! dark:text-white!"
                                 valueClassName="text-black! dark:text-white!"
                                 className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                              />
                           )}
                        />
                     )}

                     <div className={isFixedTransport ? "sm:col-span-2" : ""}>
                        <InputText
                           label={isFixedTransport ? `Monto fijo quincenal: ${label}` : `Monto C$: ${label}`}
                           type="text"
                           inputMode="decimal"
                           placeholder="0.00"
                           className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!"
                           labelClassName="text-black! dark:text-white!"
                           {...register(`allowances.${index}.income_amount`, {
                              required: false,
                              onChange: (evt) => {
                                 evt.target.value = formatAmount(evt.target.value, 6, 2);
                              },
                              setValueAs: (value: any) => {
                                 const stringValue = typeof value === "string" ? value : String(value || "");
                                 const trimmed = stringValue.trim();
                                 return trimmed ? parseFloat(trimmed.replace(/,/g, "")) : 0;
                              },
                              validate: (value?: number) =>
                                 (value !== undefined && value > 0) ||
                                 "El monto debe ser mayor a 0",
                           })}
                           error={
                              errors.allowances?.[index]?.income_amount &&
                              errors.allowances?.[index]?.income_amount?.message
                           }
                        />
                     </div>
                  </div>
               );
            })
         }

         <div className="border-t border-t-slate-300 dark:border-t-neutral-600 -mx-6"></div>

         <div className="flex min-w-0 flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
            <Button
               type="button"
               size="giant"
               label="Cancelar"
               onClick={onCancel}
               className="w-full min-w-0 shrink-0 text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30! sm:w-auto!"
            />
            <Button
               type="button"
               size="giant"
               label={submitLabel}
               disabled={isSubmitting || !isValid || (!allowEmpty && (!isDirty || fields.length === 0)) || (allowEmpty && !isDirty)}
               isLoading={isSubmitting}
               onClick={handleSubmit(handleSubmitAllowance)}
               className="w-full min-w-0 shrink-0 text-[15px]! rounded-md! bg-alpac-primary-500 text-white! disabled:opacity-60! disabled:cursor-not-allowed! sm:w-auto!"
            />
         </div>

      </div>
   )
}