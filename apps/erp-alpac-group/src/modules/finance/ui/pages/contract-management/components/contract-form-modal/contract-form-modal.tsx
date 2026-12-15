import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Button,
  Dropdown,
  InputText,
  Modal,
  Textarea,
} from "@alpac/design-system";
import {
  CalendarDays,
  DollarSign,
  FileSignature,
  Paperclip,
  UploadCloud,
  UserRound,
} from "lucide-react";

import { formatNumberWithDecimals } from "@app/shared/utils/string.utils";
import { ContractCurrencyOptions } from "@app/modules/finance/domain/enums/contract-currency.enum";
import { ContractPaymentFrequencyOptions } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import {
  CONTRACT_PDF_ACCEPT,
  MAX_CONTRACT_PDF_BYTES,
  addYearsToIsoDate,
  formatFileSize,
  isPdfFile,
  nextDayIsoDate,
  todayIsoDate,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-pdf.utils";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/Responses/contract-responses/get-contracts.response";
import type {
  ContractFormMode,
  ContractFormValues,
} from "@app/modules/finance/ui/pages/contract-management/contract-management.types";

interface ContractFormModalProps {
  isOpen: boolean;
  mode: ContractFormMode;
  contract: ContractDto | null;
  suggestedNumber: string;
  customers: { label: string; value: string }[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: ContractFormValues, file: File | null) => void;
}

const inputClassName =
  "w-full! rounded-xl! text-[15px]! bg-white! dark:bg-[#2a2f38]! border-slate-200! dark:border-neutral-600!";
const labelClassName = "text-slate-600! dark:text-slate-300! text-[13px]!";

const TITLES: Record<ContractFormMode, string> = {
  create: "Registrar contrato",
  edit: "Editar contrato",
  renew: "Renovar contrato",
};

const SUBTITLES: Record<ContractFormMode, string> = {
  create:
    "Registra el contrato y adjunta el PDF firmado por el cliente.",
  edit: "Actualiza los datos del contrato. Puedes reemplazar el PDF.",
  renew:
    "Extiende la vigencia del contrato. Si no adjuntas un PDF, se conserva el actual.",
};

const buildEmptyValues = (contractNumber: string): ContractFormValues => ({
  contract_number: contractNumber,
  customer_id: "",
  start_date: todayIsoDate(),
  end_date: addYearsToIsoDate(todayIsoDate(), 1),
  amount: "",
  currency: "USD",
  payment_frequency: "monthly",
  notes: "",
});

export const ContractFormModal = function ({
  isOpen,
  mode,
  contract,
  suggestedNumber,
  customers,
  isSubmitting = false,
  onClose,
  onSubmit,
}: ContractFormModalProps) {
  const { register, control, handleSubmit, reset } =
    useForm<ContractFormValues>({
      defaultValues: buildEmptyValues(suggestedNumber),
    });

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setPdfFile(null);
    setFileError("");
    setFormError("");

    if (!contract) {
      reset(buildEmptyValues(suggestedNumber));
      return;
    }

    if (mode === "renew") {
      const nextStart = nextDayIsoDate(contract.end_date);

      reset({
        contract_number: contract.contract_number,
        customer_id: contract.customer_id,
        start_date: nextStart,
        end_date: addYearsToIsoDate(nextStart, 1),
        amount: String(contract.amount),
        currency: contract.currency,
        payment_frequency: contract.payment_frequency,
        notes: contract.notes ?? "",
      });
      return;
    }

    reset({
      contract_number: contract.contract_number,
      customer_id: contract.customer_id,
      start_date: contract.start_date,
      end_date: contract.end_date,
      amount: String(contract.amount),
      currency: contract.currency,
      payment_frequency: contract.payment_frequency,
      notes: contract.notes ?? "",
    });
  }, [contract, isOpen, mode, reset, suggestedNumber]);

  const handleSelectFile = (file: File | null) => {
    setFileError("");

    if (!file) {
      setPdfFile(null);
      return;
    }

    if (!isPdfFile(file)) {
      setFileError("Solo se aceptan archivos PDF.");
      return;
    }

    if (file.size > MAX_CONTRACT_PDF_BYTES) {
      setFileError("El PDF no debe superar los 10 MB.");
      return;
    }

    setPdfFile(file);
  };

  const handleFormSubmit = (values: ContractFormValues) => {
    setFormError("");

    const amount = Number(values.amount.replace(/,/g, "").trim());

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("El monto debe ser mayor que cero.");
      return;
    }

    if (values.end_date < values.start_date) {
      setFormError("La fecha de fin no puede ser anterior a la de inicio.");
      return;
    }

    const requiresFile = !contract?.document;

    if (requiresFile && !pdfFile) {
      setFileError("Adjunta el PDF firmado del contrato.");
      return;
    }

    onSubmit({ ...values, amount: String(amount) }, pdfFile);
  };

  const existingDocumentName = contract?.document?.file_name ?? "";
  const fileName = pdfFile
    ? `${pdfFile.name} · ${formatFileSize(pdfFile.size)}`
    : existingDocumentName
      ? `Actual: ${existingDocumentName}`
      : "Sin documento adjunto";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      variant="default"
      title=""
      panelClassName="max-w-[900px]! rounded-2xl! overflow-hidden"
      contentClassName="px-0!"
    >
      <form className="flex flex-col" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="flex items-center gap-4 border-b border-slate-200 px-8 py-6 dark:border-neutral-700">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-alpac-primary-100 text-alpac-primary-700 dark:bg-alpac-primary-900/40 dark:text-alpac-primary-300">
            <FileSignature size={32} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h2 className="m-0! text-[28px]! font-semibold! tracking-tight text-slate-900 dark:text-white">
              {TITLES[mode]}
            </h2>
            <p className="m-0! mt-1! text-sm! text-slate-500 dark:text-slate-400">
              {SUBTITLES[mode]}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 px-8 py-6 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 md:col-span-2">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <UserRound size={18} className="text-slate-400" /> Información
              general
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputText
                label="N° de contrato"
                isRequired
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("contract_number", { required: true })}
              />

              <Controller
                name="customer_id"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Dropdown
                    label="Cliente"
                    isRequired
                    options={customers}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
                    appearance="dark"
                    className={inputClassName}
                    labelClassName={labelClassName}
                    valueClassName="text-black! dark:text-white!"
                    placeholder="Selecciona un cliente"
                    disabled={mode === "renew"}
                  />
                )}
              />

              <InputText
                label="Vigente desde"
                isRequired
                type="date"
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("start_date", { required: true })}
              />

              <InputText
                label="Vigente hasta"
                isRequired
                type="date"
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("end_date", { required: true })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <DollarSign size={18} className="text-slate-400" /> Condiciones
            </div>

            <Controller
              name="amount"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <InputText
                  label="Monto"
                  isRequired
                  inputMode="decimal"
                  className={inputClassName}
                  labelClassName={labelClassName}
                  value={field.value}
                  onChange={(event) =>
                    field.onChange(
                      formatNumberWithDecimals(event.target.value),
                    )
                  }
                />
              )}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                name="currency"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Dropdown
                    label="Moneda"
                    isRequired
                    options={ContractCurrencyOptions}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
                    appearance="dark"
                    className={inputClassName}
                    labelClassName={labelClassName}
                    valueClassName="text-black! dark:text-white!"
                  />
                )}
              />

              <Controller
                name="payment_frequency"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Dropdown
                    label="Frecuencia de pago"
                    isRequired
                    options={ContractPaymentFrequencyOptions}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
                    appearance="dark"
                    className={inputClassName}
                    labelClassName={labelClassName}
                    valueClassName="text-black! dark:text-white!"
                  />
                )}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <CalendarDays size={18} className="text-slate-400" /> Observaciones
            </div>

            <Textarea
              label="Observaciones"
              rows={4}
              className={inputClassName}
              labelClassName={labelClassName}
              {...register("notes")}
            />
          </div>

          <div className="flex flex-col gap-3 rounded-2xl bg-slate-100/80 p-4 dark:bg-neutral-800/60 md:col-span-2">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Paperclip size={18} className="text-slate-400" /> Documento firmado
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                (PDF, máximo 10 MB)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                size="medium"
                icon={<UploadCloud size={16} />}
                label={pdfFile ? "Cambiar PDF" : "Seleccionar PDF"}
                className="text-[14px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
                onClick={() => fileInputRef.current?.click()}
              />

              <input
                ref={fileInputRef}
                type="file"
                accept={CONTRACT_PDF_ACCEPT}
                className="hidden"
                onChange={(event) => {
                  handleSelectFile(event.target.files?.[0] ?? null);
                  event.target.value = "";
                }}
              />

              <span className="truncate text-sm text-slate-600 dark:text-slate-300">
                {fileName}
              </span>
            </div>

            {fileError && (
              <p className="m-0! text-xs! text-red-600 dark:text-red-400">
                {fileError}
              </p>
            )}
          </div>
        </div>

        {formError && (
          <div className="mx-8 mb-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-900/20 dark:text-red-300">
            {formError}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-200 px-8 py-4 dark:border-neutral-700">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
          />
          <Button
            type="submit"
            size="giant"
            label={TITLES[mode]}
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! text-white!"
          />
        </div>
      </form>
    </Modal>
  );
};
