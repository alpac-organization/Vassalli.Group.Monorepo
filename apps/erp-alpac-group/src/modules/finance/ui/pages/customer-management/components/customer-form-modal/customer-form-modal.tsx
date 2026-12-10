import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { Building2, CalendarClock, UserRound, UserRoundPlus } from "lucide-react";
import { IdentificationEnum } from "@app/core/enums/identification.enum";
import { ConstitutionEnum } from "@app/core/enums/constitution.enum";
import {
  getTaxRegimeOptions,
  isTaxRegimeEditable,
  resolveTaxRegimeForType,
} from "@app/core/enums/tax-regime.enum";
import type { AgencyDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-agencies.response";
import type { CustomerDetailDto, CustomerFormValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";
import { CustomerAttachments } from "@app/modules/finance/ui/pages/customer-management/components/customer-attachments/customer-attachments";
import {
  CustomerContactsEditor,
  toContactInputs,
} from "@app/modules/finance/ui/pages/customer-management/components/customer-contacts/customer-contacts";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CustomerFormValues) => void;
  isSubmitting?: boolean;
  customer?: CustomerDetailDto | null;
  agencies: AgencyDto[];
  costCenters: { label: string; value: string }[];
  isCostCentersLoading?: boolean;
};

const inputCls = "w-full! rounded-xl! text-[15px]! bg-white! dark:bg-[#2a2f38]! border-slate-200! dark:border-neutral-600!";
const labelCls = "text-slate-600! dark:text-slate-300! text-[13px]!";

const defaultValues: CustomerFormValues = {
  legal_name: "", trade_name: "", identification_number: "", identification_type: "", customer_type: "",
  tax_regime: "", agency_id: "", credit_days: 0, grace_days: 0, address: "",
  contacts: [], cost_center_ids: [], attachments: [], attachment_ids_to_delete: [],
};

export const CustomerFormModal = ({
  isOpen, onClose, onSubmit, isSubmitting, customer, agencies, costCenters, isCostCentersLoading,
}: Props) => {
  const { register, control, handleSubmit, reset, watch, setValue, getValues } = useForm<CustomerFormValues>({ defaultValues });
  const attachments = watch("attachments");
  const contacts = watch("contacts");
  const customerType = watch("customer_type");
  const taxRegimeOptions = useMemo(() => getTaxRegimeOptions(customerType), [customerType]);
  const isTaxRegimeEditableForType = isTaxRegimeEditable(customerType);

  const handleAddAttachments = (files: CustomerFormValues["attachments"]) => {
    setValue("attachments", [...(getValues("attachments") ?? []), ...files]);
  };

  const handleRemoveAttachment = (index: number) => {
    setValue("attachments", (getValues("attachments") ?? []).filter((_, i) => i !== index));
  };

  const handleRenameAttachment = (index: number, name: string) => {
    setValue(
      "attachments",
      (getValues("attachments") ?? []).map((file, i) => (i === index ? { ...file, file_name: name } : file)),
    );
  };

  const handleCustomerTypeChange = (value: string | null, onChange: (value: string) => void) => {
    const nextType = value ?? "";
    onChange(nextType);
    setValue("tax_regime", resolveTaxRegimeForType(nextType, getValues("tax_regime")));
  };

  useEffect(() => {
    if (!isOpen) return;
    if (customer) {
      reset({
        legal_name: customer.legal_name ?? "",
        trade_name: customer.trade_name ?? "",
        identification_number: customer.identification_number ?? "",
        identification_type: customer.identification_type ?? "",
        customer_type: customer.customer_type ?? "",
        tax_regime: resolveTaxRegimeForType(customer.customer_type, customer.tax_regime),
        agency_id: customer.agency_id ?? "",
        credit_days: customer.credit_days ?? 0,
        grace_days: customer.grace_days ?? 0,
        address: customer.address ?? "",
        contacts: toContactInputs(customer.contacts),
        cost_center_ids: (customer.cost_centers ?? []).map((costCenter) => costCenter.cost_center_id),
        attachments: [],
        attachment_ids_to_delete: [],
      });
    } else reset(defaultValues);
  }, [customer, isOpen, reset]);

  const idOptions = Object.values(IdentificationEnum).map(i => ({ label: i.label, value: i.stringValue }));
  const typeOptions = Object.values(ConstitutionEnum).map(i => ({ label: i.label, value: i.stringValue }));
  const agencyOptions = agencies.map(a => ({ label: a.name, value: a.agency_id }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="5xl"
      variant="default"
      title=""
      panelClassName="max-w-[980px]! rounded-2xl! overflow-hidden"
      contentClassName="px-0!"
    >
      <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center gap-4 border-b border-slate-200 px-8 py-6 dark:border-neutral-700">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-alpac-primary-100 text-alpac-primary-700 dark:bg-alpac-primary-900/40 dark:text-alpac-primary-300">
            <UserRoundPlus size={32} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h2 className="m-0! text-[28px]! font-semibold! tracking-tight text-slate-900 dark:text-white">Nuevo cliente</h2>
            <p className="m-0! mt-1! text-sm! text-slate-500 dark:text-slate-400">Registra la información del cliente de forma rápida y clara.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 px-8 py-6 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 md:col-span-2">
            <div className="flex items-start gap-3">
              <div className="mt-3 text-slate-400"><UserRound size={20} /></div>
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                <InputText label="Razón social / Nombre" isRequired maxLength={200} className={inputCls} labelClassName={labelCls} {...register("legal_name", { required: true })} />
                <InputText label="Nombre comercial" maxLength={200} className={inputCls} labelClassName={labelCls} {...register("trade_name")} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Building2 size={18} className="text-slate-400" /> Información de identificación
            </div>
            <Controller name="customer_type" control={control} rules={{ required: true }} render={({ field }) => (
              <Dropdown label="Tipo de cliente" isRequired options={typeOptions} value={field.value || null} onChange={v => handleCustomerTypeChange(v as string | null, field.onChange)} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
            )} />
            <Controller name="tax_regime" control={control} render={({ field }) => (
              <Dropdown label="Régimen fiscal" options={taxRegimeOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} disabled={!customerType || !isTaxRegimeEditableForType} placeholder={customerType ? "Seleccionar régimen" : "Selecciona el tipo de cliente"} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
            )} />
            <Controller name="identification_type" control={control} render={({ field }) => (
              <Dropdown label="Tipo identificación" options={idOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
            )} />
            <InputText label="Número identificación" maxLength={14} className={inputCls} labelClassName={labelCls} {...register("identification_number")} />
          </div>

          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <CalendarClock size={18} className="text-slate-400" /> Condiciones comerciales
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputText label="Días crédito" type="number" className={inputCls} labelClassName={labelCls} {...register("credit_days", { valueAsNumber: true })} />
              <InputText label="Días gracia" type="number" className={inputCls} labelClassName={labelCls} {...register("grace_days", { valueAsNumber: true })} />
            </div>
            <Controller name="agency_id" control={control} render={({ field }) => (
              <Dropdown label="Agencia" options={agencyOptions} value={field.value || null} onChange={v => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
            )} />
            <Controller name="cost_center_ids" control={control} render={({ field }) => (
              <Dropdown
                label="Centros donde se atiende"
                multiple
                isLoading={isCostCentersLoading}
                options={costCenters}
                value={field.value ?? []}
                onChange={v => field.onChange(Array.isArray(v) ? v : [])}
                placeholder="Seleccionar centros..."
                appearance="dark"
                className={inputCls}
                labelClassName={labelCls}
                valueClassName="text-black! dark:text-white!"
                menuClassName="w-auto! max-w-[360px]!"
                menuWidth={320}
              />
            )} />
            <InputText label="Dirección" className={inputCls} labelClassName={labelCls} {...register("address")} />
          </div>

          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 md:col-span-2">
            <CustomerContactsEditor value={contacts ?? []} onChange={(next) => setValue("contacts", next)} />
          </div>

          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 md:col-span-2">
            <CustomerAttachments
              existing={[]}
              value={attachments}
              deletedIds={[]}
              isEditing
              onAdd={handleAddAttachments}
              onRemoveNew={handleRemoveAttachment}
              onRemoveExisting={() => undefined}
              onRenameNew={handleRenameAttachment}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-8 py-4 dark:border-neutral-700">
          <Button type="button" size="giant" label="Cancelar" onClick={onClose}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!" />
          <Button type="submit" size="giant" label="Guardar cliente" isLoading={isSubmitting}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! text-white!" />
        </div>
      </form>
    </Modal>
  );
};
