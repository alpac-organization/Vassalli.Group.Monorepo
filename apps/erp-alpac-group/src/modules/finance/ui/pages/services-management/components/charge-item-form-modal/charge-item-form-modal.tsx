import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button, InputText, Modal } from "@alpac/design-system";
import { Hash, Tag } from "lucide-react";
import type { ChargeItemFormValues } from "@app/modules/finance/ui/pages/services-management/services-management.types";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: ChargeItemFormValues) => void;
  isSubmitting?: boolean;
};

const inputCls = "w-full! rounded-xl! text-[15px]! bg-white! dark:bg-[#2a2f38]! border-slate-200! dark:border-neutral-600!";
const labelCls = "text-slate-600! dark:text-slate-300! text-[13px]!";

const defaultValues: ChargeItemFormValues = { code: "", name: "", description: "" };

export const ChargeItemFormModal = ({ isOpen, onClose, onSubmit, isSubmitting }: Props) => {
  const { register, handleSubmit, reset } = useForm<ChargeItemFormValues>({ defaultValues });

  useEffect(() => {
    if (isOpen) reset(defaultValues);
  }, [isOpen, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="3xl"
      variant="default"
      title=""
      panelClassName="max-w-[680px]! rounded-2xl! overflow-hidden"
      contentClassName="px-0!"
    >
      <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center gap-4 border-b border-slate-200 px-8 py-6 dark:border-neutral-700">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alpac-primary-100 text-alpac-primary-700 dark:bg-alpac-primary-900/40 dark:text-alpac-primary-300">
            <Tag size={28} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h2 className="m-0! text-[24px]! font-semibold! tracking-tight text-slate-900 dark:text-white">Registrar rubro</h2>
            <p className="m-0! mt-1! text-sm! text-slate-500 dark:text-slate-400">Agrega un rubro a la categoría de servicio seleccionada.</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-8 py-6">
          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Hash size={18} className="text-slate-400" /> Información del rubro
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputText label="Código" isRequired className={inputCls} labelClassName={labelCls} {...register("code", { required: true })} />
              <InputText label="Nombre" isRequired className={inputCls} labelClassName={labelCls} {...register("name", { required: true })} />
            </div>
            <InputText label="Descripción" className={inputCls} labelClassName={labelCls} {...register("description")} />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-8 py-4 dark:border-neutral-700">
          <Button type="button" size="giant" label="Cancelar" onClick={onClose}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!" />
          <Button type="submit" size="giant" label="Guardar rubro" isLoading={isSubmitting}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! text-white!" />
        </div>
      </form>
    </Modal>
  );
};
