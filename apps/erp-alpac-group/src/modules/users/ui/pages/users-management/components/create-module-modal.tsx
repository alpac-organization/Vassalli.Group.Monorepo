import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
  Textarea,
} from "@alpac/design-system";
import { Save, X } from "lucide-react";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
  MODAL_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  MODAL_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";

export interface CreateModuleFormValues {
  module_name: string;
  code?: string;
  path_redirect?: string;
  description?: string;
  image_url?: string;
}

export interface CreateModuleModalProps {
  isOpen: boolean;
  isSaving?: boolean;
  onClose: () => void;
  onSubmit: (values: CreateModuleFormValues) => void;
}

export function CreateModuleModal({
  isOpen,
  isSaving = false,
  onClose,
  onSubmit,
}: CreateModuleModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateModuleFormValues>({
    mode: "onChange",
    defaultValues: {
      module_name: "",
      code: "",
      path_redirect: "",
      description: "",
      image_url: "",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({
      module_name: "",
      code: "",
      path_redirect: "",
      description: "",
      image_url: "",
    });
  }, [isOpen, reset]);

  const handleValidSubmit = (data: CreateModuleFormValues) => {
    onSubmit({
      module_name: data.module_name.trim(),
      code: data.code?.trim() || undefined,
      path_redirect: data.path_redirect?.trim() || undefined,
      description: data.description?.trim() || undefined,
      image_url: data.image_url?.trim() || undefined,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="2xl"
      panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <form
        onSubmit={handleSubmit(handleValidSubmit)}
        className="flex min-h-0 flex-1 flex-col"
        noValidate
      >
        <ScrollArea contentClassName="pb-4">
          <div className="flex flex-col gap-4">
            <SectionHeader
              headerClassName="pr-10"
              title="Crear nuevo módulo"
              subtitle="Registra un módulo faltante en el catálogo para poder asignarlo a los perfiles de usuario."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputText
                label="Nombre del módulo *"
                placeholder="Ej. Compras, Inventario, Usuarios"
                className={inputClassName}
                labelClassName={labelClassName}
                error={errors.module_name?.message}
                {...register("module_name", {
                  required: "El nombre del módulo es obligatorio.",
                })}
              />

              <InputText
                label="Código (opcional, se genera automático si se omite)"
                placeholder="Ej. COM-129U, INV-001, USER-002"
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("code")}
              />

              <InputText
                label="Ruta de redirección (path_redirect)"
                placeholder="Ej. purchasing, inventory, control-users"
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("path_redirect")}
              />

              <InputText
                label="URL de imagen (opcional)"
                placeholder="https://..."
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("image_url")}
              />
            </div>

            <Textarea
              label="Descripción"
              placeholder="Breve descripción de las funciones de este módulo..."
              className={inputClassName}
              labelClassName={labelClassName}
              {...register("description")}
            />
          </div>
        </ScrollArea>

        <div className="mt-2 shrink-0 border-t border-slate-200 pt-4 dark:border-neutral-700 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            icon={<X size={16} />}
            disabled={isSaving}
            onClick={onClose}
            className={secondaryButtonClassName}
          />
          <Button
            type="submit"
            size="giant"
            label="Crear módulo"
            icon={<Save size={16} />}
            isLoading={isSaving}
            disabled={isSaving}
            className={primaryButtonClassName}
          />
        </div>
      </form>
    </Modal>
  );
}
