import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import { IdentificationEnum } from "@app/core/enums/identification.enum";
import { ConstitutionEnum } from "@app/core/enums/constitution.enum";
import {
  getTaxRegimeOptions,
  isTaxRegimeEditable,
  resolveTaxRegimeForType,
} from "@app/core/enums/tax-regime.enum";
import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

type Props = { isOpen: boolean; onClose: () => void; customer?: CustomerDto | null; };
type Form = { legal_name: string; trade_name: string; identification_number: string; identification_type: string; customer_type: string; tax_regime: string; agency_id: string; credit_days: number; grace_days: number; address: string; };
const inputCls = "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600!";
const labelCls = "text-black! dark:text-white!";
const defaults: Form = { legal_name: "", trade_name: "", identification_number: "", identification_type: "", customer_type: "", tax_regime: "", agency_id: "", credit_days: 0, grace_days: 0, address: "" };

export const CustomerModal = ({ isOpen, onClose, customer }: Props) => {
  const { companyId, moduleCode } = useUserStore();
  const { RegisterCustomer, PatchCustomer, GetAgencies } = useCustomer();
  const { register, control, handleSubmit, reset, watch, setValue, getValues } = useForm<Form>({ defaultValues: defaults });
  const customerType = watch("customer_type");
  const taxRegimeOptions = useMemo(() => getTaxRegimeOptions(customerType), [customerType]);
  const isTaxRegimeEditableForType = isTaxRegimeEditable(customerType);
  const agenciesQuery = GetAgencies({ company_id: companyId, module_code: moduleCode, page_number: 1, page_size: 100 }, { enabled: isOpen });

  useEffect(() => {
    if (isOpen) {
      reset({
        ...defaults,
        legal_name: customer?.legal_name ?? "",
        trade_name: customer?.trade_name ?? "",
        identification_number: customer?.identification_number ?? "",
        customer_type: customer?.customer_type ?? "",
        tax_regime: resolveTaxRegimeForType(customer?.customer_type, customer?.tax_regime),
      });
    }
  }, [customer, isOpen, reset]);

  const onSubmit = (v: Form) => {
    const base = {
      company_id: companyId,
      module_code: moduleCode,
      legal_name: v.legal_name,
      trade_name: v.trade_name.trim() || null,
      identification_number: v.identification_number || null,
      identification_type: v.identification_type || null,
      customer_type: v.customer_type,
      tax_regime: v.tax_regime || null,
      agency_id: v.agency_id || null,
      credit_days: Number(v.credit_days || 0),
      grace_days: Number(v.grace_days || 0),
      address: v.address || null,
    };
    const done = { onSuccess: () => { reset(defaults); onClose(); } };
    if (customer?.customer_id) PatchCustomer.mutate({ ...base, customer_id: customer.customer_id, clear_tax_regime: !v.tax_regime, clear_agency: !v.agency_id }, done);
    else RegisterCustomer.mutate(base, done);
  };

  const idOptions = Object.values(IdentificationEnum).map(i => ({ label: i.label, value: i.stringValue }));
  const typeOptions = Object.values(ConstitutionEnum).map(i => ({ label: i.label, value: i.stringValue }));
  const agencyOptions = (agenciesQuery.data?.data ?? []).map(a => ({ label: a.name, value: a.agency_id }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={customer ? "Editar cliente" : "Crear Registro de Cliente"} variant="form" size="5xl" description="Complete la información del cliente">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <InputText label="Nombre del cliente" isRequired className={inputCls} labelClassName={labelCls} {...register("legal_name", { required: true })} />
          <InputText label="Nombre comercial" maxLength={200} className={inputCls} labelClassName={labelCls} {...register("trade_name")} />
          <InputText label="Identificación" maxLength={14} className={inputCls} labelClassName={labelCls} {...register("identification_number")} />
          <Controller name="identification_type" control={control} render={({ field }) => <Dropdown label="Tipo de identificación" options={idOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />} />
          <Controller name="customer_type" control={control} rules={{ required: true }} render={({ field }) => (
            <Dropdown
              label="Tipo de cliente"
              isRequired
              options={typeOptions}
              value={field.value || null}
              onChange={v => {
                const nextType = (v as string | null) ?? "";
                field.onChange(nextType);
                setValue("tax_regime", resolveTaxRegimeForType(nextType, getValues("tax_regime")));
              }}
              appearance="dark"
              className={inputCls}
              labelClassName={labelCls}
              valueClassName="text-black! dark:text-white!"
            />
          )} />
          <Controller name="tax_regime" control={control} render={({ field }) => (
            <Dropdown label="Régimen fiscal" options={taxRegimeOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} disabled={!customerType || !isTaxRegimeEditableForType} placeholder={customerType ? "Seleccionar régimen" : "Selecciona el tipo de cliente"} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
          )} />
          <Controller name="agency_id" control={control} render={({ field }) => <Dropdown label="Agencia" options={agencyOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />} />
          <InputText label="Días crédito" type="number" className={inputCls} labelClassName={labelCls} {...register("credit_days", { valueAsNumber: true })} />
          <InputText label="Días gracia" type="number" className={inputCls} labelClassName={labelCls} {...register("grace_days", { valueAsNumber: true })} />
          <div className="md:col-span-2"><InputText label="Dirección" className={inputCls} labelClassName={labelCls} {...register("address")} /></div>
        </div>
        <div className="-mx-6 border-t border-t-slate-300 dark:border-t-neutral-600" />
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" size="giant" label="Cancelar" onClick={onClose} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
          <Button type="submit" size="giant" label="Guardar" isLoading={RegisterCustomer.isPending || PatchCustomer.isPending} className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500! dark:bg-alpac-primary-700! text-white!" />
        </div>
      </form>
    </Modal>
  );
};
