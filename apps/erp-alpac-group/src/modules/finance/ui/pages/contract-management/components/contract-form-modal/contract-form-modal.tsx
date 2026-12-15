import { useEffect, useId, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Button,
  Dropdown,
  InputText,
  Modal,
  Textarea,
} from "@alpac/design-system";
import {
  AlertTriangle,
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
import {
  CONTRACT_PRODUCT_OPTIONS,
  SUGAR_PRESENTATION_OPTIONS,
  findActiveWarehouseContracts,
  isSugarProduct,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type {
  ContractFormMode,
  ContractFormValues,
} from "@app/modules/finance/ui/pages/contract-management/contract-management.types";

interface ContractFormModalProps {
  isOpen: boolean;
  mode: ContractFormMode;
  contract: ContractDto | null;
  existingContracts: ContractDto[];
  suggestedNumber: string;
  customers: { label: string; value: string }[];
  warehouses: { label: string; value: string }[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: ContractFormValues, file: File | null) => void;
}

const inputClassName =
  "w-full! rounded-xl! text-[15px]! text-slate-900! dark:text-white! bg-white! dark:bg-[#2a2f38]! border-slate-200! dark:border-neutral-600!";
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
  customer_name: "",
  warehouse_id: "",
  warehouse_name: "",
  product_to_store: "",
  product_presentation: "",
  tons_to_receive: "",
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
  existingContracts,
  suggestedNumber,
  customers,
  warehouses,
  isSubmitting = false,
  onClose,
  onSubmit,
}: ContractFormModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<ContractFormValues>({
    defaultValues: buildEmptyValues(suggestedNumber),
  });

  const selectedProduct = watch("product_to_store");
  const selectedWarehouse = watch("warehouse_name");
  const showSugarPresentation = isSugarProduct(selectedProduct);
  const activeWarehouseConflicts = findActiveWarehouseContracts(
    existingContracts,
    selectedWarehouse,
    mode === "create" ? null : contract?.contract_id,
  );

  const productOptions =
    selectedProduct &&
    !CONTRACT_PRODUCT_OPTIONS.some((option) => option.value === selectedProduct)
      ? [
          ...CONTRACT_PRODUCT_OPTIONS,
          { label: selectedProduct, value: selectedProduct },
        ]
      : CONTRACT_PRODUCT_OPTIONS;

  const customersListId = useId();
  const warehouseDropdownOptions = warehouses.map((warehouse) => ({
    label: warehouse.label,
    value: warehouse.label,
  }));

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
        customer_name: contract.customer_name,
        warehouse_id: contract.warehouse_id ?? "",
        warehouse_name: contract.warehouse_name ?? "",
        product_to_store: contract.product_to_store ?? "",
        product_presentation: contract.product_presentation ?? "",
        tons_to_receive:
          contract.tons_to_receive != null
            ? String(contract.tons_to_receive)
            : "",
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
      customer_name: contract.customer_name,
      warehouse_id: contract.warehouse_id ?? "",
      warehouse_name: contract.warehouse_name ?? "",
      product_to_store: contract.product_to_store ?? "",
      product_presentation: contract.product_presentation ?? "",
      tons_to_receive:
        contract.tons_to_receive != null
          ? String(contract.tons_to_receive)
          : "",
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

    const customerName = values.customer_name.trim();

    if (!customerName) {
      setFormError("Ingresa el nombre del cliente.");
      return;
    }

    const warehouseName = values.warehouse_name.trim();

    if (!warehouseName) {
      setFormError("Ingresa o selecciona la bodega.");
      return;
    }

    const productToStore = values.product_to_store.trim();

    if (!productToStore) {
      setFormError("Selecciona el producto a almacenar.");
      return;
    }

    const productPresentation = isSugarProduct(productToStore)
      ? values.product_presentation.trim()
      : "";

    if (isSugarProduct(productToStore) && !productPresentation) {
      setFormError("Selecciona la presentación del azúcar.");
      return;
    }

    const tonsToReceive = Number(values.tons_to_receive.replace(/,/g, "").trim());

    if (!Number.isFinite(tonsToReceive) || tonsToReceive <= 0) {
      setFormError("La cantidad de toneladas a recibir debe ser mayor que cero.");
      return;
    }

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

    onSubmit(
      {
        ...values,
        customer_name: customerName,
        warehouse_name: warehouseName,
        product_to_store: productToStore,
        product_presentation: productPresentation,
        tons_to_receive: String(tonsToReceive),
        amount: String(amount),
      },
      pdfFile,
    );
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
                error={errors.contract_number?.message}
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("contract_number", {
                  required: "El número de contrato es obligatorio.",
                })}
              />

              <div className="w-full">
                <InputText
                  label="Cliente"
                  isRequired
                  placeholder="Escribe el nombre del cliente"
                  list={customers.length > 0 ? customersListId : undefined}
                  autoComplete="off"
                  disabled={mode === "renew"}
                  error={errors.customer_name?.message}
                  className={inputClassName}
                  labelClassName={labelClassName}
                  {...register("customer_name", {
                    required: "El cliente es obligatorio.",
                    validate: (value) =>
                      value.trim().length > 0 || "El cliente es obligatorio.",
                  })}
                />
                {customers.length > 0 && (
                  <datalist id={customersListId}>
                    {customers.map((customer) => (
                      <option key={customer.value} value={customer.label} />
                    ))}
                  </datalist>
                )}
              </div>

              <div className="w-full">
                <Controller
                  name="warehouse_name"
                  control={control}
                  rules={{ required: "La bodega es obligatoria." }}
                  render={({ field }) => (
                    <Dropdown
                      label="Bodega"
                      isRequired
                      options={warehouseDropdownOptions}
                      value={field.value || null}
                      onChange={(value) => field.onChange(String(value ?? ""))}
                      appearance="dark"
                      placeholder="Selecciona una bodega"
                      error={errors.warehouse_name?.message}
                      className={inputClassName}
                      labelClassName={labelClassName}
                      valueClassName="text-black! dark:text-white!"
                    />
                  )}
                />
              </div>

              <div className="w-full">
                <Controller
                  name="product_to_store"
                  control={control}
                  rules={{ required: "El producto a almacenar es obligatorio." }}
                  render={({ field }) => (
                    <Dropdown
                      label="Producto a almacenar"
                      isRequired
                      options={productOptions}
                      value={field.value || null}
                      onChange={(value) => {
                        const nextProduct = String(value ?? "");
                        field.onChange(nextProduct);
                        if (!isSugarProduct(nextProduct)) {
                          setValue("product_presentation", "");
                          clearErrors("product_presentation");
                        }
                      }}
                      appearance="dark"
                      placeholder="Selecciona un producto"
                      error={errors.product_to_store?.message}
                      className={inputClassName}
                      labelClassName={labelClassName}
                      valueClassName="text-black! dark:text-white!"
                    />
                  )}
                />
              </div>

              {activeWarehouseConflicts.length > 0 && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-700/70 dark:bg-amber-900/25 dark:text-amber-200 sm:col-span-2">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <span>
                    <strong>{selectedWarehouse}</strong> ya se encuentra en
                    arriendo ({activeWarehouseConflicts[0]?.contract_number} ·{" "}
                    {activeWarehouseConflicts[0]?.customer_name}). Al guardar se
                    te consultará si deseas subarrendarla.
                  </span>
                </div>
              )}

              {showSugarPresentation && (
                <div className="w-full">
                  <Controller
                    name="product_presentation"
                    control={control}
                    rules={{
                      validate: (value) =>
                        !showSugarPresentation ||
                        Boolean(value?.trim()) ||
                        "Selecciona la presentación del azúcar.",
                    }}
                    render={({ field }) => (
                      <Dropdown
                        label="Tipo / Presentación de azúcar"
                        isRequired
                        options={SUGAR_PRESENTATION_OPTIONS}
                        value={field.value || null}
                        onChange={(value) => field.onChange(String(value ?? ""))}
                        appearance="dark"
                        placeholder="Selecciona presentación de azúcar"
                        error={errors.product_presentation?.message}
                        className={inputClassName}
                        labelClassName={labelClassName}
                        valueClassName="text-black! dark:text-white!"
                      />
                    )}
                  />
                </div>
              )}

              <div className={showSugarPresentation ? "w-full" : "w-full sm:col-span-2"}>
                <Controller
                  name="tons_to_receive"
                  control={control}
                  rules={{
                    required: "La cantidad de toneladas es obligatoria.",
                  }}
                  render={({ field }) => (
                    <InputText
                      label="Toneladas a recibir"
                      isRequired
                      inputMode="decimal"
                      placeholder="0.00"
                      suffix="ton"
                      error={errors.tons_to_receive?.message}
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
              </div>

              <InputText
                label="Vigente desde"
                isRequired
                type="date"
                error={errors.start_date?.message}
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("start_date", {
                  required: "La fecha de inicio es obligatoria.",
                })}
              />

              <InputText
                label="Vigente hasta"
                isRequired
                type="date"
                error={errors.end_date?.message}
                className={inputClassName}
                labelClassName={labelClassName}
                {...register("end_date", {
                  required: "La fecha de fin es obligatoria.",
                })}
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
              rules={{ required: "El monto es obligatorio." }}
              render={({ field }) => (
                <InputText
                  label="Monto"
                  isRequired
                  inputMode="decimal"
                  placeholder="0.00"
                  error={errors.amount?.message}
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
