import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Avatar, Badges, Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { IdCard, MapPin, Phone, UserRound } from "lucide-react";
import { IdentificationEnum } from "@app/core/enums/identification.enum";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import type { ConsigneeDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-consignees.response";
import type { CustomerDetailDto, CustomerFormValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";
import { getCustomerTypeBadge } from "@app/modules/finance/ui/pages/customer-management/utils/customer-type-badge";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CustomerFormValues) => void;
  isSubmitting?: boolean;
  customer?: CustomerDetailDto | null;
  isLoading?: boolean;
  consignees: ConsigneeDto[];
  initialEditing?: boolean;
};

const inputCls = "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600!";
const labelCls = "text-black! dark:text-white!";

const toFormValues = (customer?: CustomerDetailDto | null, consignees: ConsigneeDto[] = []): CustomerFormValues => ({
  legal_name: customer?.legal_name ?? "",
  identification_number: customer?.identification_number ?? "",
  identification_type: customer?.identification_type ?? "",
  customer_type: customer?.customer_type ?? "",
  consignee_id: consignees.find((c) => c.name === customer?.consignee_name)?.consignee_id ?? "",
  credit_days: customer?.credit_days ?? 0,
  grace_days: customer?.grace_days ?? 0,
  phone: customer?.phone ?? "",
  address: customer?.address ?? "",
});

export const CustomerDetailModal = ({
  isOpen, onClose, onSubmit, isSubmitting, customer, isLoading, consignees, initialEditing = false,
}: Props) => {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const { register, control, handleSubmit, reset } = useForm<CustomerFormValues>({
    defaultValues: toFormValues(customer, consignees),
  });

  useEffect(() => {
    if (!isOpen) return;
    setIsEditing(initialEditing);
    reset(toFormValues(customer, consignees));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialEditing, customer?.customer_id]);

  useEffect(() => {
    if (!isOpen || isEditing) return;
    reset(toFormValues(customer, consignees));
  }, [isOpen, isEditing, customer, consignees, reset]);

  const customerTypeBadge = getCustomerTypeBadge(customer?.customer_type);
  const hasCustomer = Boolean(customer);
  const idOptions = Object.values(IdentificationEnum).map((i) => ({ label: i.label, value: i.stringValue }));
  const consigneeOptions = consignees.map((c) => ({ label: c.name, value: c.consignee_id }));

  const closeModal = () => { setIsEditing(false); onClose(); };

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      setIsEditing(false);
    } catch {
      // error handled by caller
    }
  });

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
                  <Controller name="identification_type" control={control} render={({ field }) => (
                    <Dropdown label="Tipo identificación" options={idOptions} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
                  )} />
                ) : (
                  <DetailField compact icon={<UserRound size={16} />} label="Tipo identificación" value={customer?.identification_type ?? "—"} />
                )}
                {isEditing ? (
                  <InputText label="Número identificación" className={inputCls} labelClassName={labelCls} {...register("identification_number")} />
                ) : (
                  <DetailField compact icon={<IdCard size={16} />} label="Número identificación" value={customer?.identification_number ?? "—"} />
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
                  <Controller name="consignee_id" control={control} render={({ field }) => (
                    <Dropdown label="Consignatario" options={consigneeOptions} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} appearance="dark" className={inputCls} labelClassName={labelCls} valueClassName="text-black! dark:text-white!" />
                  )} />
                ) : (
                  <DetailField compact label="Consignatario" value={customer?.consignee_name ?? "—"} />
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200 pt-5 dark:border-neutral-700">
              <h3 className="m-0! text-[13px]! font-semibold! uppercase tracking-wide text-slate-500 dark:text-slate-300">Contacto</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {isEditing ? (
                  <InputText label="Teléfono" className={inputCls} labelClassName={labelCls} {...register("phone")} />
                ) : (
                  <DetailField compact icon={<Phone size={16} />} label="Teléfono" value={customer?.phone ?? "—"} />
                )}
                {isEditing ? (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <InputText label="Dirección" className={inputCls} labelClassName={labelCls} {...register("address")} />
                  </div>
                ) : (
                  <DetailField compact icon={<MapPin size={16} />} label="Dirección" value={customer?.address ?? "—"} containerClass="sm:col-span-2 lg:col-span-3" />
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-200 dark:border-neutral-700">
              {isEditing ? (
                <>
                  <Button type="button" size="giant" label="Cancelar" onClick={() => { setIsEditing(false); reset(toFormValues(customer, consignees)); }}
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
