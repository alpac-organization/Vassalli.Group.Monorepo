import { useEffect, useMemo, useState } from "react";

import { FormProvider, useFieldArray, useForm } from "react-hook-form";

import {
  AccordionGroup,
  Badges,
  Button,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";

import {
  quoteFormPrimaryButtonClassName,
  quoteFormSecondaryButtonClassName,
} from "@app/modules/purchasing/ui/pages/quotes/components/create-quote-modal/styles/create-quote-form.styles";

import {
  Building2Icon,
  CircleAlert,
  MapPinIcon,
  PlusIcon,
  SaveIcon,
  XIcon,
} from "lucide-react";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { QuoteDetailAccordion } from "@app/modules/purchasing/ui/pages/quotes/components/create-quote-modal/components/quote-detail-accordion/quote-detail-accordion";
import {
  purchaseRequestDestinationBadgeVariants,
  purchaseRequestPriorityBadgeVariants,
  purchaseRequestTypeBadgeVariants,
} from "@app/modules/purchasing/ui/pages/purchase-requests/purchase-request.variants";
import { PriorityLevelEnum } from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import { formatBranchDisplay } from "@app/shared/utils/branch-display.utils";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { usePurchaseRequestDetail } from "@app/modules/purchasing/ui/hooks/purchase/usePurchaseRequestDetail";
import { Loader } from "@app/shared/components/loaders/loader";
import { QuoteProductModal } from "./components/quote-products-modal/quote-product-modal";
import type { CreateQuoteModalProps } from "@app/modules/purchasing/ui/pages/quotes/components/create-quote-modal/types/create-quote-modal.types";
import type { PurchaseRequestProductInformation } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-request-details-response";
import type { RequestedProducts } from "./types/create-quote-form.types";
import type { RegisterQuoteRequest } from "@app/modules/purchasing/domain/ApiContract/Requests/quote/register-quote-request";
import type { DraftQuotationItem } from "./components/quote-products-modal/quote-product-modal.types";
import {
  hasEnoughSuppliersPerProduct,
  resolveMinSuppliersPerProduct,
} from "@app/modules/purchasing/ui/pages/quotes/components/create-quote-modal/utils/has-enough-suppliers-per-product";
import { useQuotes } from "@app/modules/purchasing/ui/hooks/quote/useQuote";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { DetailField } from "@app/shared/components/detail-field/detail-field";

const defaultFormValues: RequestedProducts = {
  requested_products: [],
};

export function CreateQuoteModal({
  isOpen,
  onClose,
  purchaseRequest,
  onRequestError,
  onRequestSuccess,
}: CreateQuoteModalProps) {
  const { companyId, moduleCode } = useUserStore();

  const methods = useForm<RequestedProducts>({
    defaultValues: defaultFormValues,
    mode: "onSubmit",
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  const { fields } = useFieldArray({
    control,
    name: "requested_products",
  });

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [closedProductIds, setClosedProductIds] = useState<string[]>([]);
  const [isQuoteProductModalOpen, setIsQuoteProductModalOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<
    PurchaseRequestProductInformation[]
  >([]);
  const [quotationItems, setQuotationItems] = useState<DraftQuotationItem[]>(
    [],
  );

  const openProducts = useMemo(
    () =>
      fields
        .map((field) => field.id)
        .filter((id) => !closedProductIds.includes(id)),
    [fields, closedProductIds],
  );

  const purchaseRequestId = isOpen
    ? (purchaseRequest?.purchase_request_id ?? "")
    : "";

  const { GetPurchaseRequestDetails, GetPurchaseRequestProducts } =
    usePurchaseRequestDetail({
      getPurchaseRequestDetailsPayload: {
        company_id: companyId,
        module_code: moduleCode,
        purchase_request_id: purchaseRequestId,
      },
      getPurchaseRequestProductsPayload: {
        company_id: companyId,
        module_code: moduleCode,
        purchase_request_id: purchaseRequestId,
      },
    });

  const { RegisterQuote } = useQuotes();
  const { getMappedError } = useMappedError();

  const {
    data: purchaseRequestDetails,
    isLoading: isLoadingPurchaseRequestDetails,
    isFetching: isFetchingPurchaseRequestDetails,
  } = GetPurchaseRequestDetails;

  const {
    data: purchaseRequestProducts,
    isLoading: isLoadingPurchaseRequestProducts,
    isFetching: isFetchingPurchaseRequestProducts,
  } = GetPurchaseRequestProducts;

  const isRegisteringQuote = RegisterQuote.isPending;

  const isLoading =
    isOpen &&
    (isLoadingPurchaseRequestDetails ||
      isFetchingPurchaseRequestDetails ||
      isLoadingPurchaseRequestProducts ||
      isFetchingPurchaseRequestProducts ||
      isRegisteringQuote);

  const hasQuotedProducts = quotationItems.length > 0;
  const hasMissingProformaPdf = quotationItems.some(
    (item) =>
      !item.attachments?.pdf_base64?.trim() ||
      !item.attachments?.pdf_file_name?.trim(),
  );
  const effectiveRequestType =
    purchaseRequestDetails?.request_type ?? purchaseRequest?.request_type;
  const effectivePriorityLevel =
    purchaseRequestDetails?.priority_level ?? purchaseRequest?.priority_level;
  const minSuppliersRequired = resolveMinSuppliersPerProduct(
    effectiveRequestType,
    effectivePriorityLevel,
  );
  const branchDisplay = formatBranchDisplay(
    purchaseRequestDetails?.branch_information,
    purchaseRequest?.branch_name || "No asignada",
  );
  const workAreaName =
    purchaseRequestDetails?.information_from_requesting_area?.work_area_name?.trim() ||
    purchaseRequest?.work_area_name?.trim() ||
    "";
  const costCenterName =
    purchaseRequestDetails?.cost_center_information?.cost_center_name?.trim() ||
    "";
  const requesterInfo =
    purchaseRequestDetails?.creator_user_information ??
    purchaseRequest?.creator_user_information;
  const approverInfo =
    purchaseRequestDetails?.reviewer_user_information ??
    purchaseRequest?.approved_by_user_information;
  const requestedAtRaw =
    purchaseRequestDetails?.request_date ??
    purchaseRequest?.request_date ??
    purchaseRequestDetails?.created_at ??
    purchaseRequest?.created_at ??
    "";
  const approvedAtRaw =
    purchaseRequestDetails?.revision_date ??
    purchaseRequest?.revision_date ??
    "";
  const requestedAtFormatted = requestedAtRaw
    ? formatDateToSpanishWords(requestedAtRaw)
    : "";
  const approvedAtFormatted = approvedAtRaw
    ? formatDateToSpanishWords(approvedAtRaw)
    : "";

  const resetQuoteDraft = () => {
    reset(defaultFormValues);
    setClosedProductIds([]);
    setSelectedProducts([]);
    setQuotationItems([]);
    setIsQuoteProductModalOpen(false);
  };

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setClosedProductIds([]);
      setSelectedProducts([]);
      setQuotationItems([]);
      setIsQuoteProductModalOpen(false);
    }
  }

  useEffect(() => {
    if (!isOpen) {
      reset(defaultFormValues);
      return;
    }

    const requestId = purchaseRequestDetails?.purchase_request_id;

    if (!purchaseRequestDetails || !requestId) return;

    const requestedProducts = purchaseRequestProducts?.data ?? [];

    reset({
      ...defaultFormValues,
      requested_products: requestedProducts.map(
        (product: PurchaseRequestProductInformation) => ({
          ...product,
          suppliers: [],
        }),
      ),
    });
  }, [isOpen, purchaseRequestDetails, purchaseRequestProducts, reset]);

  const [isConfirmDiscardOpen, setIsConfirmDiscardOpen] = useState(false);

  const handleCancel = () => {
    resetQuoteDraft();
    onClose();
  };

  const handleAttemptClose = () => {
    if (isSubmitting || isRegisteringQuote) return;
    if (hasQuotedProducts) {
      setIsConfirmDiscardOpen(true);
    } else {
      handleCancel();
    }
  };

  const handleSelectProduct = (
    product: PurchaseRequestProductInformation,
    isChecked: boolean,
  ) => {
    const productId = product.product_details?.product_id;

    setSelectedProducts((prevArray) => {
      if (!isChecked) {
        return prevArray.filter(
          (item) => item.product_details?.product_id !== productId,
        );
      }

      if (
        prevArray.some((item) => item.product_details?.product_id === productId)
      ) {
        return prevArray;
      }

      return [...prevArray, product];
    });
  };

  const handleCloseQuoteProductModal = () => {
    setIsQuoteProductModalOpen(false);
    setSelectedProducts([]);
  };

  const handleQuoteProducts = () => {
    if (selectedProducts.length < 1) {
      onRequestError?.("Seleccione al menos un producto para cotizar");
      return;
    }

    setIsQuoteProductModalOpen(true);
  };

  const handleEditProductQuotation = (
    product: PurchaseRequestProductInformation,
  ) => {
    setSelectedProducts([product]);
    setIsQuoteProductModalOpen(true);
  };

  const onSubmit = () => {
    if (!quotationItems.length) {
      onRequestError?.(
        "Debe cotizar al menos un producto con sus proveedores antes de guardar.",
      );
      return;
    }

    if (!hasEnoughSuppliersPerProduct(quotationItems, minSuppliersRequired)) {
      onRequestError?.(
        minSuppliersRequired === 1
          ? "Cada producto debe cotizarse con al menos 1 proveedor."
          : `Cada producto debe cotizarse con al menos ${minSuppliersRequired} proveedores distintos para competir.`,
      );
      return;
    }

    if (hasMissingProformaPdf) {
      onRequestError?.(
        "Cada cotización debe incluir el PDF de la proforma antes de guardar.",
      );
      return;
    }

    const payload: RegisterQuoteRequest = {
      company_id: companyId,
      module_code: moduleCode,
      quotation_items: quotationItems.map((draftItem) => {
        const { product_id, supplier_legal_name, ...item } = draftItem;
        void product_id;
        void supplier_legal_name;

        return {
          ...item,
          create_supplier_product_if_missing: false,
        };
      }),
    };

    RegisterQuote.mutate(payload, {
      onSuccess() {
        onRequestSuccess?.("Cotización registrada con éxito.");
        resetQuoteDraft();
        onClose();
      },
      onError(error) {
        const mappedError = getMappedError(error);
        const typeError = mappedError.typeError;
        const quoteErrorMessages: Record<string, string> = {
          "ERP:SUPPLIER_PRODUCT_NOT_FOUND":
            "No existe vínculo proveedor–producto en el catálogo. Vincule el proveedor al producto antes de cotizar.",
          "ERP:UNIT_MEASURE_REQUIRED":
            "El vínculo proveedor–producto no tiene unidad de medida. Complétela en el catálogo.",
        };
        onRequestError?.(
          quoteErrorMessages[typeError] ||
            mappedError.description ||
            "Error al registrar la cotización.",
        );
      },
    });
  };

  return (
    <>
      {isLoading && (
        <Loader
          title={
            isRegisteringQuote
              ? "Registrando cotización..."
              : "Cargando Productos Solicitados..."
          }
        />
      )}
      <Modal
        isOpen={isOpen}
        onClose={handleAttemptClose}
        variant="default"
        size="6xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
        contentClassName="flex min-h-0 flex-1 flex-col"
      >
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <ScrollArea contentClassName="pb-4">
              <div className="flex flex-col gap-5">
                <SectionHeader
                  headerClassName="pr-10"
                  title={
                      fields.some(
                        (field) =>
                          field.has_quotation ||
                          field.quotation_status === "Quoted" ||
                          field.quotation_status === "Selected",
                      )
                        ? "Proceso de cotización"
                        : "Iniciar proceso de cotización"
                    }
                    subtitle={
                      purchaseRequest?.code
                        ? `Revisa la solicitud ${purchaseRequest.code}, selecciona los productos pendientes y registra sus cotizaciones con proveedores.`
                        : "Revisa la solicitud, selecciona los productos pendientes y registra sus cotizaciones con proveedores."
                    }
                  >
                    {purchaseRequest?.code ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <span>Solicitud:</span>
                        <Badges
                          label={purchaseRequest.code}
                          color="bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
                          className="whitespace-nowrap"
                        />
                      </span>
                    ) : null}
                    {purchaseRequest?.request_type ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <span>Tipo:</span>
                        <Badges
                          label={
                            purchaseRequestTypeBadgeVariants[
                              purchaseRequest.request_type as keyof typeof purchaseRequestTypeBadgeVariants
                            ]?.label ?? purchaseRequest.request_type
                          }
                          color={
                            purchaseRequestTypeBadgeVariants[
                              purchaseRequest.request_type as keyof typeof purchaseRequestTypeBadgeVariants
                            ]?.badgeColor ??
                            purchaseRequestTypeBadgeVariants.default.badgeColor
                          }
                          className="whitespace-nowrap"
                        />
                      </span>
                    ) : null}
                    {effectivePriorityLevel ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <span>Prioridad:</span>
                        <Badges
                          label={
                            PriorityLevelEnum[
                              effectivePriorityLevel as keyof typeof PriorityLevelEnum
                            ]?.label ?? effectivePriorityLevel
                          }
                          color={
                            purchaseRequestPriorityBadgeVariants[
                              effectivePriorityLevel as keyof typeof purchaseRequestPriorityBadgeVariants
                            ]?.badgeColor ??
                            purchaseRequestPriorityBadgeVariants.default.badgeColor
                          }
                          className="whitespace-nowrap"
                        />
                      </span>
                    ) : null}
                    {purchaseRequest?.destination ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <span>Destino:</span>
                        <Badges
                          label={
                            purchaseRequestDestinationBadgeVariants[
                              purchaseRequest.destination as keyof typeof purchaseRequestDestinationBadgeVariants
                            ]?.label ?? purchaseRequest.destination
                          }
                          color={
                            purchaseRequestDestinationBadgeVariants[
                              purchaseRequest.destination as keyof typeof purchaseRequestDestinationBadgeVariants
                            ]?.badgeColor ??
                            purchaseRequestDestinationBadgeVariants.default.badgeColor
                          }
                          className="whitespace-nowrap"
                        />
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <span>Mín. proveedores:</span>
                      <Badges
                        label={`${minSuppliersRequired} ${minSuppliersRequired === 1 ? "proveedor" : "proveedores"}`}
                        color="info"
                        className="whitespace-nowrap"
                      />
                    </span>
                  </SectionHeader>

                {purchaseRequest?.code ? (
                  <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-neutral-700 dark:bg-[#1e2229]">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <DetailField
                        label="Sucursal"
                        value={branchDisplay.primary}
                        description={branchDisplay.secondary}
                        icon={
                          <MapPinIcon
                            size={16}
                            className="text-slate-500 dark:text-slate-300"
                          />
                        }
                      />

                      <DetailField
                        label="Área y centro de costo"
                        value={workAreaName || costCenterName || "No asignado"}
                        description={
                          workAreaName && costCenterName
                            ? costCenterName
                            : undefined
                        }
                        icon={
                          <Building2Icon
                            size={16}
                            className="text-slate-500 dark:text-slate-300"
                          />
                        }
                      />

                      <DetailField
                        label="Solicitado por"
                        value={requesterInfo?.fullname || "No disponible"}
                        description={
                          requestedAtFormatted
                            ? `Solicitada: ${requestedAtFormatted}`
                            : undefined
                        }
                        avatar={{
                          label: requesterInfo?.fullname ?? "",
                          pictureUrl: requesterInfo?.picture_url ?? undefined,
                        }}
                      />

                      <DetailField
                        label="Aprobado por (Jefe)"
                        value={
                          approverInfo?.fullname || "Pendiente de aprobación"
                        }
                        description={
                          approvedAtFormatted
                            ? `Aprobada: ${approvedAtFormatted}`
                            : undefined
                        }
                        avatar={{
                          label: approverInfo?.fullname ?? "",
                          pictureUrl: approverInfo?.picture_url ?? undefined,
                        }}
                      />
                    </div>

                    {purchaseRequestDetails?.concept ||
                    purchaseRequestDetails?.observations ? (
                      <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-neutral-700">
                        {purchaseRequestDetails?.concept ? (
                          <DetailField
                            label="Concepto de la requisición"
                            value={purchaseRequestDetails.concept}
                          />
                        ) : null}
                        {purchaseRequestDetails?.observations ? (
                          <DetailField
                            label="Observaciones"
                            value={purchaseRequestDetails.observations}
                          />
                        ) : null}
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {hasMissingProformaPdf ? (
                  <div
                    role="alert"
                    className="flex w-full items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3"
                  >
                    <CircleAlert
                      size={18}
                      className="shrink-0 text-amber-600 dark:text-amber-300"
                      aria-hidden
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                        Proforma PDF requerida
                      </span>
                      <p className="m-0 text-[13px] leading-snug text-amber-800 dark:text-amber-200/90">
                        Hay cotizaciones en borrador sin proforma PDF adjunta.
                        Edítalas antes de guardar.
                      </p>
                    </div>
                  </div>
                ) : null}

              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h3 className="m-0! text-[16px]! font-bold text-slate-800 dark:text-white!">
                      Productos solicitados
                    </h3>
                    {fields.length > 0 ? (
                      <Badges
                        color="neutral"
                        label={`${fields.filter((f) => f.has_quotation || f.quotation_status === "Quoted" || f.quotation_status === "Selected").length}/${fields.length} cotizados`}
                      />
                    ) : null}
                  </div>

                  {!!selectedProducts?.length && (
                    <Button
                      type="button"
                      label={`Cotizar Producto${selectedProducts?.length > 1 ? "s" : ""}`}
                      size="giant"
                      disabled={false}
                      onClick={handleQuoteProducts}
                      icon={<PlusIcon size={20} />}
                      className={quoteFormPrimaryButtonClassName}
                      isHiddenLabelOnMobile
                    />
                  )}
                </div>

                {fields.length === 0 ? (
                  <p className="m-0 text-sm text-slate-500 dark:text-slate-400">
                    Aún no hay productos agregados a esta cotización.
                  </p>
                ) : (
                  <AccordionGroup
                    type="multiple"
                    value={openProducts}
                    onValueChange={(value) => {
                      const nextOpen = new Set(
                        Array.isArray(value) ? value : value ? [value] : [],
                      );
                      setClosedProductIds(
                        fields
                          .map((field) => field.id)
                          .filter((id) => !nextOpen.has(id)),
                      );
                    }}
                    className="gap-3 pb-3"
                  >
                    {fields.map((field, index) => {
                      const productId = field.product_details?.product_id;
                      const productDraftQuotations = quotationItems.filter(
                        (item) =>
                          (productId && item.product_id === productId) ||
                          (field.purchase_request_item_id &&
                            item.purchase_request_item_id ===
                              field.purchase_request_item_id),
                      );

                      return (
                        <QuoteDetailAccordion
                          key={field.id}
                          accordionValue={field.id}
                          quoteDetailIndex={index}
                          requestedProduct={field}
                          assignedSuppliersCount={productDraftQuotations.length}
                          draftQuotations={productDraftQuotations}
                          isSelected={selectedProducts.some(
                            (item) =>
                              item.product_details?.product_id ===
                              field.product_details?.product_id,
                          )}
                          onSelectedChange={handleSelectProduct}
                          onEditQuotation={handleEditProductQuotation}
                        />
                      );
                    })}
                  </AccordionGroup>
                )}
              </section>
              </div>
            </ScrollArea>
            <div className="-mx-4 -mb-4 mt-0 shrink-0 border-t border-t-slate-300 bg-white px-4 py-4 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6 rounded-b-xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  label="Descartar"
                  size="giant"
                  disabled={isSubmitting || isRegisteringQuote}
                  onClick={handleAttemptClose}
                  isHiddenLabelOnMobile
                  icon={<XIcon size={20} />}
                  className={quoteFormSecondaryButtonClassName}
                />
                <Button
                  type="submit"
                  label="Guardar cotización"
                  size="giant"
                  isLoading={isSubmitting || isRegisteringQuote}
                  disabled={
                    isSubmitting ||
                    isRegisteringQuote ||
                    !hasQuotedProducts ||
                    hasMissingProformaPdf
                  }
                  isHiddenLabelOnMobile
                  icon={<SaveIcon size={20} />}
                  className={quoteFormPrimaryButtonClassName}
                />
              </div>
            </div>
          </form>
        </FormProvider>
      </Modal>

      <QuoteProductModal
        isOpen={isQuoteProductModalOpen}
        onClose={handleCloseQuoteProductModal}
        products={selectedProducts}
        existingItems={quotationItems}
        minSuppliersPerProduct={minSuppliersRequired}
        onConfirm={(items) => {
          const resolveProductId = (
            item: DraftQuotationItem,
          ): string | null => {
            const existingId = item.product_id?.trim();
            if (existingId) return existingId;

            if (selectedProducts.length === 1) {
              const onlyId =
                selectedProducts[0]?.product_details?.product_id?.trim();
              return onlyId || null;
            }

            const selectedProduct = selectedProducts.find(
              (product) =>
                Boolean(product.purchase_request_item_id) &&
                product.purchase_request_item_id ===
                  item.purchase_request_item_id,
            );

            return selectedProduct?.product_details?.product_id?.trim() || null;
          };

          const itemsWithProductId: DraftQuotationItem[] = [];
          for (const item of items) {
            const productId = resolveProductId(item);
            if (!productId) continue;
            itemsWithProductId.push({ ...item, product_id: productId });
          }

          const quotedProductIds = new Set(
            itemsWithProductId.map((item) => item.product_id),
          );
          const quotedItemIds = new Set(
            itemsWithProductId
              .map((item) => item.purchase_request_item_id)
              .filter(Boolean),
          );

          setQuotationItems((prevItems) => [
            ...prevItems.filter((item) => {
              if (item.product_id && quotedProductIds.has(item.product_id)) {
                return false;
              }

              if (
                item.purchase_request_item_id &&
                quotedItemIds.has(item.purchase_request_item_id)
              ) {
                return false;
              }

              return true;
            }),
            ...itemsWithProductId,
          ]);
          handleCloseQuoteProductModal();
        }}
      />

      <ConfirmModal
        isOpen={isConfirmDiscardOpen}
        type="CANCEL"
        title="¿Está seguro de descartar la cotización?"
        buttonActionLabel="Descartar"
        buttonCancelClass="rounded-md! h-11 px-6! text-[15px]! text-white! bg-alpac-primary-500! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-800!"
        buttonActionClass="rounded-md! h-11 px-6! text-[15px]! text-white! bg-slate-500! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!"
        onClose={() => setIsConfirmDiscardOpen(false)}
        handleFinalAction={() => {
          setIsConfirmDiscardOpen(false);
          handleCancel();
        }}
      >
        <p className="m-0 text-center text-sm text-slate-500 dark:text-slate-400">
          Tiene productos cotizados en curso. Si descarta ahora, se perderán
          todos los datos ingresados.
        </p>
      </ConfirmModal>
    </>
  );
}
