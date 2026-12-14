import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badges,
  Button,
  Dropdown,
  InputText,
  Modal,
  RadioButton,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";
import { FileCheck2Icon } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import type { PurchaseOrderDocumentModalProps } from "./purchase-order-document-modal.types";
import { SelectPaymentDocumentsModal } from "./select-payment-documents-modal";
import { PaymentMethodEnum as DocumentPaymentMethodEnum } from "@app/modules/purchasing/domain/enums/payment-method.enum";
import type { PaymentMethodType as DocumentPaymentMethodType } from "@app/modules/purchasing/domain/enums/payment-method.enum";
import {
  PaymentMethodEnum,
  PaymentMethodOptions,
} from "@app/core/enums/payment-method.enum";
import type { PaymentMethodType } from "@app/core/enums/payment-method.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { PaymentRequestPDF } from "@app/modules/purchasing/ui/pages/purchase-order/components/reports/payment-request-pdf/payment-request-pdf";
import {
  buildPaymentRequestChecklist,
  DEFAULT_PAYMENT_REQUEST_CHECKLIST,
} from "@app/modules/purchasing/ui/pages/purchase-order/components/reports/payment-request-pdf/payment-request-pdf.checklist";
import { mapTransferRequestReportToPdf } from "@app/modules/purchasing/ui/pages/purchase-order/components/reports/payment-request-pdf/map-transfer-request-report-to-pdf";
import { useCatalog } from "@app/modules/catalog/ui/hooks/useCatalog";
import { CatalogEnum } from "@app/core/enums/catalog.enum";
import { mapCatalogToOptions } from "@app/shared/utils/catalog.utils";
import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { PurchaseServices } from "@app/modules/purchasing/infrastructure/services/purchase/PurchaseServices";
import type { GetPurchaseOrderDetailsResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-order-details-response";

const purchaseServices = new PurchaseServices(warehouseHttpHandler);

const labelClassName = "text-black! dark:text-white!";
const dropdownClassName =
  "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";
const inputClassName =
  "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-black! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

const defaultPaymentMethodValue = PaymentMethodEnum.LocalTransfer.stringValue;

const CHECKLIST_ITEM_LABELS = new Map(
  DEFAULT_PAYMENT_REQUEST_CHECKLIST.flatMap((section) =>
    section.items.map((item) => [item.id, item.description] as const),
  ),
);

/**
 * Toma el payment_method_type de la cotización aceptada en el detalle.
 * El modal lo usa para filtrar el radio-button y fijar el valor inicial del PDF.
 */
const resolveAcceptedPaymentMethod = (
  details?: GetPurchaseOrderDetailsResponse | null,
): PaymentMethodType | null => {
  const accepted = details?.items.find(
    (item) => item.quotation.is_accepted_for_purchase,
  );
  return accepted?.quotation.payment_method_type ?? null;
};

export const PurchaseOrderDocumentModal = ({
  isOpen,
  onClose,
  purchaseOrderId,
  details,
}: PurchaseOrderDocumentModalProps) => {
  const { urlImage } = useCompanyStore();
  const { companyAlias, companyId, moduleCode, role, companyName } =
    useUserStore();

  const canSelectBank =
    role === RoleEnum.ADMINISTRATOR || role === RoleEnum.SUPERVISOR;

  const acceptedPaymentMethod = resolveAcceptedPaymentMethod(details);

  const availablePaymentOptions =
    acceptedPaymentMethod != null
      ? PaymentMethodOptions.filter(
          (option) => option.value === acceptedPaymentMethod,
        )
      : PaymentMethodOptions;

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>(
    acceptedPaymentMethod ?? defaultPaymentMethodValue,
  );
  const [selectedBankId, setSelectedBankId] = useState<number | string>("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [isDocumentSelectorOpen, setIsDocumentSelectorOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { GetCatalogListQuery } = useCatalog({
    company_id: companyId,
    catalog_type_id: CatalogEnum.BANKS,
  });

  const bankOptions = useMemo(
    () => mapCatalogToOptions(GetCatalogListQuery.data ?? []),
    [GetCatalogListQuery.data],
  );

  const selectedBankName =
    bankOptions.find((option) => option.value === selectedBankId)?.label ??
    null;
  const hasSelectedBank = Boolean(selectedBankName);

  const selectedDocumentLabels = useMemo(
    () =>
      Array.from(checkedIds)
        .map((id) => CHECKLIST_ITEM_LABELS.get(id))
        .filter((label): label is string => Boolean(label)),
    [checkedIds],
  );

  const branchNameForSeal = companyName;

  useEffect(() => {
    if (!isOpen) return;
    setSelectedBankId("");
    setPaymentMethod(acceptedPaymentMethod ?? defaultPaymentMethodValue);
    setReferenceNumber("");
    setCheckedIds(new Set());
    setIsDocumentSelectorOpen(false);
    setErrorMessage(null);
  }, [isOpen, acceptedPaymentMethod]);

  const resolveDocumentType = useCallback((): DocumentPaymentMethodType => {
    if (paymentMethod === PaymentMethodEnum.Check.stringValue) {
      return DocumentPaymentMethodEnum.Check.textValue;
    }
    return DocumentPaymentMethodEnum.BankTransfer.textValue;
  }, [paymentMethod]);

  const canGenerate =
    Boolean(purchaseOrderId.trim()) &&
    Boolean(paymentMethod) &&
    (!canSelectBank || hasSelectedBank) &&
    !isGenerating;

  const handleGenerate = useCallback(async () => {
    if (!purchaseOrderId.trim()) return;
    if (canSelectBank && !hasSelectedBank) {
      setErrorMessage("Seleccione un banco para continuar.");
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMessage(null);

      const documentType = resolveDocumentType();
      const report = await purchaseServices.GetPurchaseOrderDocument<
        import("@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-transfer-request-report-response").TransferRequestReportDto
      >({
        company_id: companyId,
        module_code: moduleCode,
        purchase_order_id: purchaseOrderId,
        document_type:
          documentType === DocumentPaymentMethodEnum.Check.textValue
            ? "CheckRequest"
            : "TransferRequest",
      });

      const pdfData = mapTransferRequestReportToPdf({
        report,
        documentType,
        logoUrl: urlImage || null,
        companyNameFallback: companyAlias || companyName,
        bankName: canSelectBank ? selectedBankName : null,
        branchName: branchNameForSeal,
        checklist: buildPaymentRequestChecklist(checkedIds),
        referenceNumber: referenceNumber.trim() || null,
      });

      const blob = await pdf(<PaymentRequestPDF data={pdfData} />).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      onClose();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo generar la solicitud de pago.";
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  }, [
    branchNameForSeal,
    canSelectBank,
    checkedIds,
    companyAlias,
    companyId,
    companyName,
    hasSelectedBank,
    moduleCode,
    onClose,
    purchaseOrderId,
    referenceNumber,
    resolveDocumentType,
    selectedBankName,
    urlImage,
  ]);

  useEffect(() => {
    if (!isOpen || isDocumentSelectorOpen || !canGenerate) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.shiftKey) return;
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        void handleGenerate();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDocumentSelectorOpen, canGenerate, handleGenerate]);

  const hasSinglePaymentOption = availablePaymentOptions.length === 1;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        variant="default"
        size="xl"
        panelClassName="flex h-[min(calc(100dvh-2rem),42rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ScrollArea contentClassName="pb-4">
          <div className="flex flex-col gap-5">
            <div className="pr-10">
              <SectionHeader
                title="Generar documento"
                subtitle={
                  canSelectBank
                    ? "Confirme el medio de pago, el banco, la referencia y los documentos a marcar."
                    : "Confirme el medio de pago, la referencia y los documentos a marcar."
                }
              />
            </div>

            <div className="flex flex-col gap-2">
              <p className="m-0 text-sm font-medium text-slate-800 dark:text-white">
                Medio de pago
                {hasSinglePaymentOption ? (
                  <span className="ml-1 font-normal text-slate-500 dark:text-slate-400">
                    (del proveedor seleccionado)
                  </span>
                ) : null}
              </p>
              <div className="flex flex-col gap-3">
                {availablePaymentOptions.map((option) => (
                  <RadioButton
                    key={String(option.value)}
                    label={option.label}
                    name="payment-method"
                    checked={paymentMethod === option.value}
                    onChange={() =>
                      setPaymentMethod(option.value as PaymentMethodType)
                    }
                    disabled={hasSinglePaymentOption}
                  />
                ))}
              </div>
            </div>

            {canSelectBank ? (
              <Dropdown
                label="Banco"
                isRequired
                placeholder={
                  GetCatalogListQuery.isPending
                    ? "Cargando bancos..."
                    : "Seleccione un banco"
                }
                appearance="dark"
                options={bankOptions}
                value={selectedBankId}
                onChange={(value) => {
                  setSelectedBankId(value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className={dropdownClassName}
                labelClassName={labelClassName}
                valueClassName={labelClassName}
                disabled={
                  GetCatalogListQuery.isPending || bankOptions.length === 0
                }
              />
            ) : (
              <p className="m-0 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                La selección de banco está restringida a Supervisor y Administrador.
              </p>
            )}

            <InputText
              label="No. de referencia"
              placeholder="Ej. REF-2026-001"
              value={referenceNumber}
              onChange={(event) => setReferenceNumber(event.target.value)}
              className={inputClassName}
              labelClassName={labelClassName}
            />

            <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCheck2Icon
                    size={18}
                    className="text-slate-500 dark:text-slate-300"
                    aria-hidden
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                      Documentos a marcar en la solicitud
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Seleccione los ítems que deben aparecer marcados en el documento.
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {checkedIds.size > 0 ? (
                    <Button
                      type="button"
                      size="small"
                      label="Limpiar"
                      onClick={() => setCheckedIds(new Set())}
                      className="rounded-md! bg-slate-500! text-white! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!"
                    />
                  ) : null}
                  <Button
                    type="button"
                    size="medium"
                    label={
                      checkedIds.size > 0
                        ? `Seleccionar (${checkedIds.size})`
                        : "Seleccionar documentos"
                    }
                    onClick={() => setIsDocumentSelectorOpen(true)}
                    className="rounded-md! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
                  />
                </div>
              </div>

              {selectedDocumentLabels.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-2.5 dark:border-neutral-700">
                  {selectedDocumentLabels.slice(0, 4).map((label) => (
                    <Badges
                      key={label}
                      label={label}
                      color="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-neutral-800 dark:text-slate-200 dark:border-neutral-600"
                      className="max-w-full truncate text-xs!"
                    />
                  ))}
                  {selectedDocumentLabels.length > 4 ? (
                    <Badges
                      label={`+${selectedDocumentLabels.length - 4} más`}
                      color="bg-alpac-primary-100 text-alpac-primary-800 border border-alpac-primary-200 dark:bg-alpac-primary-900/40 dark:text-alpac-primary-200 dark:border-alpac-primary-800"
                      className="text-xs!"
                    />
                  ) : null}
                </div>
              ) : (
                <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                  Ningún documento marcado todavía.
                </p>
              )}
            </div>

            {errorMessage ? (
              <p className="m-0 text-[13px] text-red-500">{errorMessage}</p>
            ) : null}
          </div>
        </ScrollArea>

        <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={onClose}
            disabled={isGenerating}
            className="h-11! w-full! rounded-md! bg-slate-500! px-6! text-[15px]! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
          />
          <Button
            type="button"
            size="giant"
            label="Generar documento · Ctrl+Enter"
            onClick={() => void handleGenerate()}
            isLoading={isGenerating}
            disabled={!canGenerate}
            className="h-11! w-full! rounded-md! bg-alpac-primary-500! px-6! text-[15px]! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
          />
        </footer>
      </Modal>

      <SelectPaymentDocumentsModal
        isOpen={isDocumentSelectorOpen}
        selectedIds={checkedIds}
        onClose={() => setIsDocumentSelectorOpen(false)}
        onConfirm={setCheckedIds}
      />
    </>
  );
};
