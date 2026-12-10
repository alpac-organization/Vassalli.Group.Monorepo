import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Avatar, Badges, Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { Building2, IdCard, MapPin, UserRound } from "lucide-react";
import { IdentificationEnum } from "@app/core/enums/identification.enum";
import {
  getTaxRegimeOptions,
  isTaxRegimeEditable,
  resolveTaxRegimeForType,
  taxRegimeLabel,
} from "@app/core/enums/tax-regime.enum";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import type { AgencyDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-agencies.response";
import type { CustomerDetailDto, CustomerFormValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";
import { getCustomerTypeBadge } from "@app/modules/finance/ui/pages/customer-management/utils/customer-type-badge";
import { CustomerAttachments } from "@app/modules/finance/ui/pages/customer-management/components/customer-attachments/customer-attachments";
import {
  CustomerContactsEditor,
  CustomerContactsView,
  toContactInputs,
} from "@app/modules/finance/ui/pages/customer-management/components/customer-contacts/customer-contacts";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CustomerFormValues) => void;
  isSubmitting?: boolean;
  customer?: CustomerDetailDto | null;
  isLoading?: boolean;
  agencies: AgencyDto[];
  costCenters: { label: string; value: string }[];
  isCostCentersLoading?: boolean;
  initialEditing?: boolean;
};

const inputCls = "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600!";
const labelCls = "text-black! dark:text-white!";

const toFormValues = (customer?: CustomerDetailDto | null): CustomerFormValues => ({
  legal_name: customer?.legal_name ?? "",
  trade_name: customer?.trade_name ?? "",
  identification_number: customer?.identification_number ?? "",
  identification_type: customer?.identification_type ?? "",
  customer_type: customer?.customer_type ?? "",
  tax_regime: resolveTaxRegimeForType(customer?.customer_type, customer?.tax_regime),
  agency_id: customer?.agency_id ?? "",
  credit_days: customer?.credit_days ?? 0,
  grace_days: customer?.grace_days ?? 0,
  address: customer?.address ?? "",
  contacts: toContactInputs(customer?.contacts),
  cost_center_ids: (customer?.cost_centers ?? []).map((costCenter) => costCenter.cost_center_id),
  attachments: [],
  attachment_ids_to_delete: [],
});

export const CustomerDetailModal = ({
  isOpen, onClose, onSubmit, isSubmitting, customer, isLoading, agencies, costCenters, isCostCentersLoading, initialEditing = false,
}: Props) => {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const { register, control, handleSubmit, reset, watch, setValue, getValues } = useForm<CustomerFormValues>({
    defaultValues: toFormValues(customer),
  });

  useEffect(() => {
    if (!isOpen) return;
    setIsEditing(initialEditing);
    reset(toFormValues(customer));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialEditing, customer?.customer_id]);

  useEffect(() => {
    if (!isOpen || isEditing) return;
    reset(toFormValues(customer));
  }, [isOpen, isEditing, customer, reset]);

  const customerTypeBadge = getCustomerTypeBadge(customer?.customer_type);
  const hasCustomer = Boolean(customer);
  const idOptions = Object.values(IdentificationEnum).map((i) => ({ label: i.label, value: i.stringValue }));
  const agencyOptions = agencies.map((a) => ({ label: a.name, value: a.agency_id }));
  const taxRegimeOptions = useMemo(() => getTaxRegimeOptions(customer?.customer_type), [customer?.customer_type]);
  const isTaxRegimeEditableForType = isTaxRegimeEditable(customer?.customer_type);
  const resolvedTaxRegime = resolveTaxRegimeForType(customer?.customer_type, customer?.tax_regime);
  const newAttachments = watch("attachments");
  const deletedIds = watch("attachment_ids_to_delete");
  const contacts = watch("contacts");

  const closeModal = () => { setIsEditing(false); onClose(); };

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      setIsEditing(false);
    } catch {
      // error handled by caller
    }
  });

  const handleAddAttachments = (files: CustomerFormValues["attachments"]) => {
    setValue("attachments", [...(getValues("attachments") ?? []), ...files]);
  };

  const handleRemoveNewAttachment = (index: number) => {
    setValue("attachments", (getValues("attachments") ?? []).filter((_, i) => i !== index));
  };

  const handleRemoveExistingAttachment = (id: string) => {
    setValue("attachment_ids_to_delete", [...(getValues("attachment_ids_to_delete") ?? []), id]);
  };

  const handleRenameNewAttachment = (index: number, name: string) => {
    setValue(
      "attachments",
      (getValues("attachments") ?? []).map((file, i) => (i === index ? { ...file, file_name: name } : file)),
    );
  };

  const selectedCostCenters = useMemo(
    () => (customer?.cost_centers ?? []).filter((costCenter) => costCenter.cost_center_id),
    [customer?.cost_centers],
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {isEditing ? "Editar cliente" : "Detalle del cliente"}
          </span>
          <div className="flex min-w-0 items-start gap-3">
            <Avatar label={customer?.legal_name ?? "—"} hasLabel={false} />
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-xl font-semibold text-slate-900 dark:text-white">
                  {customer?.legal_name ?? "—"}
                </span>
                <Badges color="info" className={customerTypeBadge.color} label={customerTypeBadge.label} />
              </div>
              {customer?.trade_name ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">{customer.trade_name}</span>
              ) : null}
              <div>
                <Badges
                  color="info"
                  className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700"
                  label={customer?.cif_code ?? "Sin CIF"}
                />
              </div>
            </div>
          </div>
        </div>
      }
      variant="default"
      size="2xl"
      panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {isLoading ? (
        <div className="py-8"><Loader title="Cargando detalle del cliente..." /></div>
      ) : !hasCustomer ? (
        <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No se encontró información del cliente.</div>
      ) : (
        <>
          <div className="-mx-6 border-b border-slate-200 dark:border-neutral-700" />
          <form
            className="flex min-h-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto pt-6 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onSubmit={submit}
          >
            <div className="flex flex-col gap-4">
              <h3 className="m-0! text-[13px]! font-semibold! uppercase tracking-wide text-slate-500 dark:text-slate-300">Identificación</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {isEditing ? (
                  <InputText label="Nombre comercial" maxLength={200} className={inputCls} labelClassName={labelCls} {...register("trade_name")} />
                ) : (
                  <DetailField compact icon={<Building2 size={16} />} label="Nombre comercial" value={customer?.trade_name ?? "—"} />
                )}
                {isEditing ? (
                  <Controller name="identification_type" control={control} render={({ field }) => (
                    <Dropdown label="Tipo identificación" options={idOptions} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
                  )} />
                ) : (
                  <DetailField compact icon={<UserRound size={16} />} label="Tipo identificación" value={customer?.identification_type ?? "—"} />
                )}
                {isEditing ? (
                  <InputText label="Número identificación" maxLength={14} className={inputCls} labelClassName={labelCls} {...register("identification_number")} />
                ) : (
                  <DetailField compact icon={<IdCard size={16} />} label="Número identificación" value={customer?.identification_number ?? "—"} />
                )}
                {isEditing ? (
                  <Controller name="tax_regime" control={control} render={({ field }) => (
                    <Dropdown label="Régimen fiscal" options={taxRegimeOptions} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} disabled={!isTaxRegimeEditableForType} placeholder={isTaxRegimeEditableForType ? "Seleccionar régimen" : "Autoseleccionado por tipo de cliente"} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
                  )} />
                ) : (
                  <DetailField compact label="Régimen fiscal" value={taxRegimeLabel(resolvedTaxRegime)} />
                )}
                <DetailField compact label="Código" value={customer?.cif_code ?? "—"} />
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200 pt-5 dark:border-neutral-700">
              <h3 className="m-0! text-[13px]! font-semibold! uppercase tracking-wide text-slate-500 dark:text-slate-300">Condiciones Comerciales</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {isEditing ? (
                  <InputText label="Días de Crédito" type="number" className={inputCls} labelClassName={labelCls} {...register("credit_days", { valueAsNumber: true })} />
                ) : (
                  <DetailField compact label="Días de Crédito" value={customer?.credit_days != null ? `${customer.credit_days} días` : "—"} />
                )}
                {isEditing ? (
                  <InputText label="Días de gracia" type="number" className={inputCls} labelClassName={labelCls} {...register("grace_days", { valueAsNumber: true })} />
                ) : (
                  <DetailField compact label="Días de gracia" value={customer?.grace_days != null ? `${customer.grace_days} días` : "—"} />
                )}
                {isEditing ? (
                  <Controller name="agency_id" control={control} render={({ field }) => (
                    <Dropdown label="Agencia" options={agencyOptions} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
                  )} />
                ) : (
                  <DetailField compact label="Agencia" value={customer?.agency_name ?? "—"} />
                )}
                {isEditing ? (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Controller name="cost_center_ids" control={control} render={({ field }) => (
                      <Dropdown
                        label="Centros donde se atiende"
                        multiple
                        isLoading={isCostCentersLoading}
                        options={costCenters}
                        value={field.value ?? []}
                        onChange={(v) => field.onChange(Array.isArray(v) ? v : [])}
                        placeholder="Seleccionar centros"
                        appearance="dark"
                        className={inputCls}
                        labelClassName={labelCls}
                        valueClassName="text-black! dark:text-white!"
                        menuClassName="w-auto! max-w-[360px]!"
                        menuWidth={320}
                      />
                    )} />
                  </div>
                ) : (
                  <DetailField
                    compact
                    label="Centros donde se atiende"
                    containerClass="sm:col-span-2 lg:col-span-3"
                    value={
                      selectedCostCenters.length === 0 ? (
                        "—"
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedCostCenters.map((costCenter) => (
                            <span
                              key={costCenter.cost_center_id}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-neutral-800 dark:text-slate-200"
                            >
                              {costCenter.cost_center_name ?? costCenter.cost_center_code ?? costCenter.cost_center_id}
                            </span>
                          ))}
                        </div>
                      )
                    }
                  />
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200 pt-5 dark:border-neutral-700">
              {isEditing ? (
                <>
                  <CustomerContactsEditor value={contacts ?? []} onChange={(next) => setValue("contacts", next)} />
                  <InputText label="Dirección" className={inputCls} labelClassName={labelCls} {...register("address")} />
                </>
              ) : (
                <>
                  <h3 className="m-0! text-[13px]! font-semibold! uppercase tracking-wide text-slate-500 dark:text-slate-300">Contactos</h3>
                  <CustomerContactsView contacts={contacts ?? []} />
                  <DetailField compact icon={<MapPin size={16} />} label="Dirección" value={customer?.address ?? "—"} />
                </>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200 pt-5 dark:border-neutral-700">
              <CustomerAttachments
                existing={customer?.attachments ?? []}
                value={newAttachments}
                deletedIds={deletedIds}
                isEditing={isEditing}
                onAdd={handleAddAttachments}
                onRemoveNew={handleRemoveNewAttachment}
                onRemoveExisting={handleRemoveExistingAttachment}
                onRenameNew={handleRenameNewAttachment}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-200 dark:border-neutral-700">
              {isEditing ? (
                <>
                  <Button type="button" size="giant" label="Cancelar" onClick={() => { setIsEditing(false); reset(toFormValues(customer)); }}
                    className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
                  <Button type="submit" size="giant" label="Guardar cambios" isLoading={isSubmitting}
                    className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500! hover:bg-alpac-primary-600! text-white! border! border-alpac-primary-500!" />
                </>
              ) : (
                <>
                  <Button type="button" size="giant" label="Editar" onClick={() => setIsEditing(true)}
                    className="w-full sm:w-auto! text-[15px]! rounded-md! bg-alpac-primary-500! hover:bg-alpac-primary-600! text-white! border! border-alpac-primary-500!" />
                  <Button type="button" size="giant" label="Cerrar" onClick={closeModal}
                    className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
                </>
              )}
            </div>
          </form>
        </>
      )}
    </Modal>
  );
};
