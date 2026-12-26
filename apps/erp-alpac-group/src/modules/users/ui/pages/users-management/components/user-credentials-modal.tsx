import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";
import { Check, Copy, Eye, EyeOff, X } from "lucide-react";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
  MODAL_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  MODAL_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";

export interface CreatedUserCredentials {
  full_name: string;
  user_name: string;
  email: string;
  password: string;
}

export interface UserCredentialsModalProps {
  isOpen: boolean;
  credentials: CreatedUserCredentials | null;
  onClose: () => void;
}

type CopyField = "user_name" | "email" | "password" | "all";

export function UserCredentialsModal({
  isOpen,
  credentials,
  onClose,
}: UserCredentialsModalProps) {
  const [showPassword, setShowPassword] = useState(true);
  const [copiedField, setCopiedField] = useState<CopyField | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShowPassword(true);
    setCopiedField(null);
  }, [isOpen, credentials]);

  const copyText = async (text: string, field: CopyField) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Fallback si el navegador bloquea clipboard API
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    }
  };

  const handleCopyAll = () => {
    if (!credentials) return;
    const summary = [
      "Credenciales de acceso al ERP",
      `Nombre: ${credentials.full_name}`,
      `Usuario: ${credentials.user_name}`,
      `Correo: ${credentials.email}`,
      `Contraseña temporal: ${credentials.password}`,
    ].join("\n");
    void copyText(summary, "all");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="success"
      size="lg"
      panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {credentials ? (
        <>
          <ScrollArea contentClassName="pb-4">
            <div className="flex flex-col gap-4">
              <SectionHeader
                headerClassName="pr-10"
                title="Usuario creado exitosamente"
                subtitle={`Comparte estas credenciales con ${credentials.full_name}.`}
              />

              <Alert
                type="warning"
                title="Se mostrará una sola vez"
                message="Guarda o copia esta contraseña ahora. Por seguridad, al cerrar esta ventana no podrá volver a visualizarse."
              />

              {/* Usuario */}
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <InputText
                    label="Usuario"
                    readOnly
                    value={credentials.user_name}
                    className={inputClassName}
                    labelClassName={labelClassName}
                  />
                </div>
                <Button
                  type="button"
                  size="giant"
                  label={copiedField === "user_name" ? "Copiado" : "Copiar"}
                  icon={
                    copiedField === "user_name" ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )
                  }
                  onClick={() =>
                    void copyText(credentials.user_name, "user_name")
                  }
                  className="shrink-0 rounded-md! border border-slate-300 bg-transparent! px-3.5! text-xs! text-slate-700! hover:bg-slate-100! dark:border-neutral-600 dark:text-slate-200! dark:hover:bg-white/5!"
                />
              </div>

              {/* Correo */}
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <InputText
                    label="Correo electrónico"
                    readOnly
                    value={credentials.email}
                    className={inputClassName}
                    labelClassName={labelClassName}
                  />
                </div>
                <Button
                  type="button"
                  size="giant"
                  label={copiedField === "email" ? "Copiado" : "Copiar"}
                  icon={
                    copiedField === "email" ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )
                  }
                  onClick={() => void copyText(credentials.email, "email")}
                  className="shrink-0 rounded-md! border border-slate-300 bg-transparent! px-3.5! text-xs! text-slate-700! hover:bg-slate-100! dark:border-neutral-600 dark:text-slate-200! dark:hover:bg-white/5!"
                />
              </div>

              {/* Contraseña */}
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <InputText
                    label="Contraseña temporal"
                    type={showPassword ? "text" : "password"}
                    readOnly
                    value={credentials.password}
                    className={`${inputClassName} font-mono!`}
                    labelClassName={labelClassName}
                  />
                </div>
                <Button
                  type="button"
                  size="giant"
                  label=""
                  icon={showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="shrink-0 rounded-md! border border-slate-300 bg-transparent! px-3! text-slate-700! hover:bg-slate-100! dark:border-neutral-600 dark:text-slate-200! dark:hover:bg-white/5!"
                />
                <Button
                  type="button"
                  size="giant"
                  label={copiedField === "password" ? "Copiado" : "Copiar"}
                  icon={
                    copiedField === "password" ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )
                  }
                  onClick={() =>
                    void copyText(credentials.password, "password")
                  }
                  className="shrink-0 rounded-md! border border-slate-300 bg-transparent! px-3.5! text-xs! text-slate-700! hover:bg-slate-100! dark:border-neutral-600 dark:text-slate-200! dark:hover:bg-white/5!"
                />
              </div>
            </div>
          </ScrollArea>

          <div className="mt-2 shrink-0 border-t border-slate-200 pt-4 dark:border-neutral-700 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              size="giant"
              label={copiedField === "all" ? "Credenciales copiadas" : "Copiar todo"}
              icon={copiedField === "all" ? <Check size={16} /> : <Copy size={16} />}
              onClick={handleCopyAll}
              className={primaryButtonClassName}
            />
            <Button
              type="button"
              size="giant"
              label="Entendido, cerrar"
              icon={<X size={16} />}
              onClick={onClose}
              className={secondaryButtonClassName}
            />
          </div>
        </>
      ) : null}
    </Modal>
  );
}
