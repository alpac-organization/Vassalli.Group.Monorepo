import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Button,
  Dropdown,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
  Switch,
  Textarea,
} from "@alpac/design-system";
import { Save, X } from "lucide-react";
import type { ModuleStatusValue } from "@app/modules/users/domain/api-contract/users.types";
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
  icon_normal_url?: string;
  icon_neutral_url?: string;
  status: ModuleStatusValue;
  assign_to_all_companies: boolean;
}

export interface CreateModuleModalProps {
  isOpen: boolean;
  isSaving?: boolean;
  onClose: () => void;
  onSubmit: (values: CreateModuleFormValues) => void;
}

const MODULE_STATUS_OPTIONS: { label: string; value: ModuleStatusValue }[] = [
  { label: "Activo", value: "Active" },
  { label: "En mantenimiento", value: "Maintenance" },
  { label: "Inactivo", value: "Inactive" },
];

export function CreateModuleModal({
  isOpen,
  isSaving = false,
  onClose,
  onSubmit,
}: CreateModuleModalProps) {
  const {
    register,
    control,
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
      icon_normal_url: "",
      icon_neutral_url: "",
      status: "Active",
      assign_to_all_companies: false,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({
      module_name: "",
      code: "",
      path_redirect: "",
      description: "",
      icon_normal_url: "",
      icon_neutral_url: "",
      status: "Active",
      assign_to_all_companies: false,
    });
  }, [isOpen, reset]);

  const handleValidSubmit = (data: CreateModuleFormValues) => {
    onSubmit({
      module_name: data.module_name.trim(),
      code: data.code?.trim() || undefined,
      path_redirect: data.path_redirect?.trim() || undefined,
      description: data.description?.trim() || undefined,
      icon_normal_url: data.icon_normal_url?.trim() || undefined,
      icon_neutral_url: data.icon_neutral_url?.trim() || undefined,
      status: data.status,
      assign_to_all_companies: Boolean(data.assign_to_all_companies),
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
              subtitle="Registra un módulo para la empresa actual o para todas las empresas activas."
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
                label="Código (opcional, automático si se omite)"
                placeholder="Ej. COM-001, INV-002"
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("code")}
              />

              <InputText
                label="Ruta de redirección (path_redirect)"
                placeholder="Ej. /purchasing, /inventory"
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("path_redirect")}
              />

              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    label="Estado del módulo"
                    labelClassName={labelClassName}
                    className={inputClassName}
                    options={MODULE_STATUS_OPTIONS}
                    value={field.value}
                    onChange={(val) =>
                      field.onChange((val as ModuleStatusValue) || "Active")
                    }
                  />
                )}
              />

              <InputText
                label="Ícono modo claro (icon_normal_url)"
                placeholder="https://... o /icons/modules/..."
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("icon_normal_url")}
              />

              <InputText
                label="Ícono modo oscuro (icon_neutral_url)"
                placeholder="https://... o /icons/modules/..."
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("icon_neutral_url")}
              />
            </div>

            <Controller
              name="assign_to_all_companies"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-neutral-700">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      Habilitar en todas las empresas activas
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Si está desactivado, solo se vinculará a la empresa actual.
                    </span>
                  </div>
                  <Switch
                    checked={field.value}
                    onChange={() => field.onChange(!field.value)}
                  />
                </div>
              )}
            />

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
