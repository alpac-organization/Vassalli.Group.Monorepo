import { Badges, Button, Modal } from "@alpac/design-system";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import type { CustomerDetailDto } from "../../customer-management.types";
import { getCustomerTypeBadge } from "../../utils/customer-type-badge";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  customer?: CustomerDetailDto | null;
  isLoading?: boolean;
};

export const CustomerDetailModal = ({ isOpen, onClose, customer, isLoading }: Props) => {
  const customerTypeBadge = getCustomerTypeBadge(customer?.customer_type);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detalle del cliente" variant="default" size="4xl"
      description="Información general del cliente seleccionado">
      <div className="flex flex-col gap-5">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-neutral-600 dark:bg-[#1f232b]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField label="Razón social" value={customer?.legal_name} />
            <DetailField label="CIF" value={customer?.cif_code} />
            <DetailField label="Identificación" value={customer?.identification_number} />
            <DetailField label="Tipo identificación" value={customer?.identification_type} />
            <DetailField label="Tipo cliente" value={<Badges label={customerTypeBadge.label} color={customerTypeBadge.color} />} />
            <DetailField label="Consignatario" value={customer?.consignee_name} />
            <DetailField label="Días crédito" value={customer?.credit_days?.toString()} />
            <DetailField label="Días gracia" value={customer?.grace_days?.toString()} />
            <DetailField label="Teléfono" value={customer?.phone} />
            <DetailField label="Dirección" value={customer?.address} containerClass="sm:col-span-2 lg:col-span-3" />
          </div>
          {isLoading && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Cargando detalle...</p>}
        </div>
        <div className="-mx-6 border-t border-t-slate-300 dark:border-t-neutral-600" />
        <div className="flex justify-end">
          <Button type="button" size="giant" label="Cerrar" onClick={onClose}
            className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
        </div>
      </div>
    </Modal>
  );
};
