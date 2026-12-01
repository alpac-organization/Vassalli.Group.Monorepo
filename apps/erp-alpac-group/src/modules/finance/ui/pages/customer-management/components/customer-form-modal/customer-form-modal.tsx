import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { IdentificationEnum } from "@app/core/enums/identification.enum";
import { ConstitutionEnum } from "@app/core/enums/constitution.enum";
import type { ConsigneeDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-consignees.response";
import type { CustomerDetailDto, CustomerFormValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CustomerFormValues) => void;
  isSubmitting?: boolean;
  customer?: CustomerDetailDto | null;
  consignees: ConsigneeDto[];
};

const inputCls = "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600!";
const labelCls = "text-black! dark:text-white!";

const defaultValues: CustomerFormValues = {
  legal_name: "", identification_number: "", identification_type: "", customer_type: "",
  consignee_id: "", credit_days: 0, grace_days: 0, phone: "", address: "",
};

export const CustomerFormModal = ({ isOpen, onClose, onSubmit, isSubmitting, customer, consignees }: Props) => {
  const { register, control, handleSubmit, reset } = useForm<CustomerFormValues>({ defaultValues });

  useEffect(() => {
    if (!isOpen) return;
    if (customer) {
      reset({
        legal_name: customer.legal_name ?? "",
        identification_number: customer.identification_number ?? "",
        identification_type: customer.identification_type ?? "",
        customer_type: customer.customer_type ?? "",
        consignee_id: consignees.find(c => c.name === customer.consignee_name)?.consignee_id ?? "",
        credit_days: customer.credit_days ?? 0,
        grace_days: customer.grace_days ?? 0,
        phone: customer.phone ?? "",
        address: customer.address ?? "",
      });
    } else reset(defaultValues);
  }, [customer, consignees, isOpen, reset]);

  const idOptions = Object.values(IdentificationEnum).map(i => ({ label: i.label, value: i.stringValue }));
  const typeOptions = Object.values(ConstitutionEnum).map(i => ({ label: i.label, value: i.stringValue }));
  const consigneeOptions = consignees.map(c => ({ label: c.name, value: c.consignee_id }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="5xl" variant="form"
      title={customer ? "Editar cliente" : "Registrar cliente"}
      description="Complete la información del cliente">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <InputText label="Razón social / Nombre" isRequired className={inputCls} labelClassName={labelCls} {...register("legal_name", { required: true })} />
          <InputText label="Identificación" className={inputCls} labelClassName={labelCls} {...register("identification_number")} />
          <Controller name="identification_type" control={control} render={({ field }) => (
            <Dropdown label="Tipo de identificación" options={idOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
          )} />
          <Controller name="customer_type" control={control} rules={{ required: true }} render={({ field }) => (
            <Dropdown label="Tipo de cliente" isRequired options={typeOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
          )} />
          <Controller name="consignee_id" control={control} render={({ field }) => (
            <Dropdown label="Consignatario" options={consigneeOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
          )} />
          <InputText label="Teléfono" className={inputCls} labelClassName={labelCls} {...register("phone")} />
          <InputText label="Días de crédito" type="number" className={inputCls} labelClassName={labelCls} {...register("credit_days", { valueAsNumber: true })} />
          <InputText label="Días de gracia" type="number" className={inputCls} labelClassName={labelCls} {...register("grace_days", { valueAsNumber: true })} />
          <div className="md:col-span-2">
            <InputText label="Dirección" className={inputCls} labelClassName={labelCls} {...register("address")} />
          </div>
        </div>
        <div className="-mx-6 border-t border-t-slate-300 dark:border-t-neutral-600" />
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" size="giant" label="Cancelar" onClick={onClose}
            className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
          <Button type="submit" size="giant" label={customer ? "Guardar cambios" : "Guardar"} isLoading={isSubmitting}
            className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500! dark:bg-alpac-primary-700! text-white!" />
        </div>
      </form>
    </Modal>
  );
};
