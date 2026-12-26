import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Button,
  Checkbox,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";
import { KeyRound, X } from "lucide-react";
import type { UserManagementListItem } from "@app/modules/users/domain/api-contract/users.types";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
  MODAL_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  MODAL_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";

export interface ChangePasswordModalProps {
  isOpen: boolean;
  user: UserManagementListItem | null;
  isSaving?: boolean;
  onClose: () => void;
  onConfirm: (newPassword: string, revokeActiveSessions: boolean) => void;
}

interface ChangePasswordForm {
  new_password: string;
  confirm_password: string;
  revoke_active_sessions: boolean;
}

export function ChangePasswordModal({
  isOpen,
  user,
  isSaving = false,
  onClose,
  onConfirm,
}: ChangePasswordModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    mode: "onChange",
    defaultValues: {
      new_password: "",
      confirm_password: "",
      revoke_active_sessions: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({
      new_password: "",
      confirm_password: "",
      revoke_active_sessions: true,
    });
  }, [isOpen, user, reset]);

  const newPasswordValue = watch("new_password");

  const onValidSubmit = (data: ChangePasswordForm) => {
    onConfirm(data.new_password.trim(), data.revoke_active_sessions);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="lg"
      panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <form
        onSubmit={handleSubmit(onValidSubmit)}
        className="flex min-h-0 flex-1 flex-col"
        noValidate
      >
        <ScrollArea contentClassName="pb-4">
          <div className="flex flex-col gap-4">
            <SectionHeader
              headerClassName="pr-10"
              title="Cambiar contraseña"
              subtitle={`Define una nueva contraseña para ${user?.full_name || user?.user_name || "el usuario seleccionado"}.`}
            />

            <InputText
              label="Nueva contraseña * (mínimo 8 caracteres)"
              type="password"
              isPassword
              placeholder="Ingresa la nueva contraseña"
              className={inputClassName}
              labelClassName={labelClassName}
              error={errors.new_password?.message}
              {...register("new_password", {
                required: "La nueva contraseña es obligatoria.",
                minLength: {
                  value: 8,
                  message:
                    "La nueva contraseña debe tener al menos 8 caracteres.",
                },
              })}
            />

            <InputText
              label="Confirmar nueva contraseña *"
              type="password"
              isPassword
              placeholder="Repite la nueva contraseña"
              className={inputClassName}
              labelClassName={labelClassName}
              error={errors.confirm_password?.message}
              {...register("confirm_password", {
                required: "Debe confirmar la contraseña.",
                validate: (value) =>
                  value === newPasswordValue || "Las contraseñas no coinciden.",
              })}
            />

            <Controller
              name="revoke_active_sessions"
              control={control}
              render={({ field }) => (
                <Checkbox
                  name="revoke-active-sessions"
                  checked={field.value}
                  onChange={(e) => field.onChange(Boolean(e.target.checked))}
                  label="Cerrar sesiones activas del usuario inmediatamente"
                />
              )}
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
            label="Actualizar contraseña"
            icon={<KeyRound size={16} />}
            isLoading={isSaving}
            disabled={isSaving}
            className={primaryButtonClassName}
          />
        </div>
      </form>
    </Modal>
  );
}
