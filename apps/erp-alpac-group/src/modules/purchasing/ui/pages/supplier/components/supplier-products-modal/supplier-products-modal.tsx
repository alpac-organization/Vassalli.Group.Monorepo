import { useCallback, useMemo, useState } from "react";
import {
  Button,
  ContextMenu,
  DataTable,
  Dropdown,
  InputText,
  Modal,
  Pagination,
  type TableColumn,
} from "@alpac/design-system";
import { PlusIcon } from "lucide-react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetProductResponse } from "@app/modules/product/domain/ApiContract/Responses/product/get-product.response";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { SelectProductModal } from "@app/modules/product/ui/views/select-product-modal/select-product-modal";
import { useSupplier } from "@app/modules/purchasing/ui/hooks/supplier/useSupplier";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useUnitOfMeasurement } from "@app/modules/unit-of-measurement/hooks/useUnitOfMeasurement";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { Loader } from "@app/shared/components/loaders/loader";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { readPagedRows } from "@app/shared/utils/paged-response.utils";
import type { SupplierLinkedProduct } from "@app/modules/purchasing/domain/ApiContract/shared/supplier/supplier-product";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import type { SupplierProductsModalProps } from "@app/modules/purchasing/ui/pages/supplier/components/supplier-products-modal/supplier-products-modal.types";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { ProductPriceEditModal } from "@app/modules/product/ui/views/product-price-edit-modal/product-price-edit-modal";
import { ProductPriceHistoryModal } from "@app/modules/product/ui/views/product-price-history-modal/product-price-history-modal";

const PAGE_SIZE = 10;

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";
const deleteButtonClass =
  "rounded-md! h-11 px-6! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 hover:border-red-400 dark:hover:border-red-500/60 hover:text-red-700 dark:hover:text-red-300 shadow-sm transition-all duration-200";
const cancelButtonClass =
  "rounded-md! h-11 px-6! hover:bg-slate-200 bg-slate-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600";

type ProductFilters = {
  code: string;
  product_name: string;
  unit_measure_id: string | null;
  page_number: number;
};

const emptyFilters: ProductFilters = {
  code: "",
  product_name: "",
  unit_measure_id: null,
  page_number: 1,
};

export const SupplierProductsModal = ({
  isOpen,
  onClose,
  selectedSupplier,
  productUsageType,
  canAssociate = false,
  onRequestSuccess,
  onRequestError,
}: SupplierProductsModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const [draftFilters, setDraftFilters] =
    useState<ProductFilters>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<ProductFilters>(emptyFilters);
  const [selectedProduct, setSelectedProduct] =
    useState<SupplierLinkedProduct | null>(null);
  const [pendingUnlink, setPendingUnlink] =
    useState<SupplierLinkedProduct | null>(null);
  const [isPriceEditOpen, setIsPriceEditOpen] = useState(false);
  const [isPriceHistoryOpen, setIsPriceHistoryOpen] = useState(false);
  const [isSelectProductOpen, setIsSelectProductOpen] = useState(false);

  const codeFilter = appliedFilters.code.trim() || undefined;
  const productNameFilter = appliedFilters.product_name.trim() || undefined;
  const unitMeasureFilter = appliedFilters.unit_measure_id || undefined;

  const { GetSupplierDetails, UpdateSupplier } = useSupplier({
    supplierDetailFilters:
      isOpen && selectedSupplier?.supplier_id
        ? {
            company_id: companyId,
            module_code: moduleCode,
            supplier_id: selectedSupplier.supplier_id,
            page_number: appliedFilters.page_number,
            page_size: PAGE_SIZE,
            code: codeFilter,
            product_name: productNameFilter,
            unit_measure_id: unitMeasureFilter,
            product_usage_type: productUsageType,
          }
        : undefined,
  });

  const { GetSupplierDetails: GetAllSupplierDetails } = useSupplier({
    supplierDetailFilters:
      isOpen && canAssociate && selectedSupplier?.supplier_id
        ? {
            company_id: companyId,
            module_code: moduleCode,
            supplier_id: selectedSupplier.supplier_id,
            page_number: 1,
            page_size: 1000,
            product_usage_type: productUsageType,
          }
        : undefined,
  });

  const { DeleteProductSupplierLink } = useProduct();

  const { GetUnitMeasurements } = useUnitOfMeasurement({
    payloadUnitOfMeasurement: {
      companie_id: companyId,
      module_code: moduleCode,
    },
    enabled: isOpen,
  });

  const { data: supplierDetails, isPending, isFetching } = GetSupplierDetails;

  const { rows: products, total: totalRecords } = readPagedRows(
    supplierDetails?.products,
  );

  const linkedProducts = useMemo(() => {
    const allRows = readPagedRows(GetAllSupplierDetails.data?.products).rows;
    return allRows.length > 0 ? allRows : products;
  }, [GetAllSupplierDetails.data?.products, products]);

  const linkedProductIds = useMemo(
    () => linkedProducts.map((product) => product.product_id).filter(Boolean),
    [linkedProducts],
  );

  const unitOptions = useMemo(() => {
    const units = GetUnitMeasurements.data;
    if (!units || !Array.isArray(units)) return [];
    return units.map((item) => ({
      value: item.unit_measure_id,
      label: item.symbol ? `${item.name} (${item.symbol})` : item.name,
    }));
  }, [GetUnitMeasurements.data]);

  const unitLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const option of unitOptions) {
      map.set(option.value, option.label);
    }
    return map;
  }, [unitOptions]);

  const supplierName =
    supplierDetails?.supplier_legal_name ??
    selectedSupplier?.supplier_legal_name ??
    "proveedor";

  const supplierId = selectedSupplier?.supplier_id ?? "";

  const onEditPrices = (row: SupplierLinkedProduct) => {
    setSelectedProduct(row);
    setIsPriceEditOpen(true);
  };

  const onViewHistory = (row: SupplierLinkedProduct) => {
    setSelectedProduct(row);
    setIsPriceHistoryOpen(true);
  };

  const productColumns: TableColumn<SupplierLinkedProduct>[] = useMemo(
    () => [
      {
        key: "code",
        label: "Código",
        render: (row) => row.code || "—",
      },
      { key: "product_name", label: "Producto" },
      {
        key: "unit_measure_id",
        label: "UoM vínculo",
        render: (row) =>
          unitLabelById.get(row.unit_measure_id) ??
          row.unit_measure_id ??
          "—",
      },
      {
        key: "currency",
        label: "Moneda",
        render: (row) => row.currency ?? "—",
      },
      {
        key: "unit_price",
        label: "Precio unitario",
        render: (row) =>
          formatCurrency(row.unit_price, row.currency ?? "USD"),
      },
      {
        key: "last_price_update",
        label: "Última actualización",
        render: (row) =>
          row.last_price_update
            ? formatDateToSpanishWords(row.last_price_update)
            : "—",
      },
      {
        key: "tier_prices",
        label: "Preferencial",
        render: (row) =>
          (row.tier_prices?.length ?? 0) > 0 ? "Sí" : "No",
      },
      {
        key: "actions",
        label: "Acciones",
        render: (row) => (
          <ContextMenu
            triggerClassName={contextMenuButton}
            items={[
              {
                label: "Editar precios",
                onClick: () => onEditPrices(row),
              },
              {
                label: "Ver historial",
                onClick: () => onViewHistory(row),
              },
              ...(canAssociate
                ? [
                    {
                      label: "Quitar vínculo",
                      onClick: () => setPendingUnlink(row),
                    },
                  ]
                : []),
            ]}
          />
        ),
      },
    ],
    [canAssociate, unitLabelById],
  );

  const handleApplyFilters = () => {
    setAppliedFilters({
      ...draftFilters,
      code: draftFilters.code.trim(),
      product_name: draftFilters.product_name.trim(),
      page_number: 1,
    });
  };

  const handleClearFilters = () => {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const handlePageChange = useCallback((page: number) => {
    setAppliedFilters((prev) => ({
      ...prev,
      page_number: page,
    }));
  }, []);

  const handleClose = () => {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setSelectedProduct(null);
    setPendingUnlink(null);
    setIsPriceEditOpen(false);
    setIsPriceHistoryOpen(false);
    setIsSelectProductOpen(false);
    onClose();
  };

  const pendingUnlinkLabel = pendingUnlink
    ? pendingUnlink.code
      ? `${pendingUnlink.code} · ${pendingUnlink.product_name}`
      : pendingUnlink.product_name
    : "";

  const isUnlinking = DeleteProductSupplierLink.isPending;

  const handleCloseUnlinkConfirm = () => {
    if (isUnlinking) return;
    setPendingUnlink(null);
  };

  const handleConfirmUnlink = () => {
    if (!pendingUnlink || !supplierId) return;

    DeleteProductSupplierLink.mutate(
      {
        company_id: companyId,
        module_code: moduleCode,
        product_id: pendingUnlink.product_id,
        supplier_id: supplierId,
      },
      {
        onSuccess: () => {
          setPendingUnlink(null);
          onRequestSuccess?.("Vínculo proveedor-producto eliminado.");
        },
        onError: (error) => {
          const mapped = getMappedError(error as ApiErrorResponse);
          onRequestError?.(
            mapped.description || "No se pudo eliminar el vínculo.",
          );
        },
      },
    );
  };

  const handleAssociateProducts = (selected: GetProductResponse[]) => {
    if (!supplierId) return;

    const alreadyLinked = new Set(linkedProductIds);
    const newProducts = selected.filter(
      (product) => !alreadyLinked.has(product.product_id),
    );

    if (newProducts.length === 0) {
      setIsSelectProductOpen(false);
      return;
    }

    UpdateSupplier.mutate(
      {
        company_id: companyId,
        module_code: moduleCode,
        supplier_id: supplierId,
        products: newProducts.map((product) => ({
          product_id: product.product_id,
          unit_price: 0,
          tier_prices: [],
        })),
      },
      {
        onSuccess: () => {
          setIsSelectProductOpen(false);
          onRequestSuccess?.(
            newProducts.length === 1
              ? "Producto vinculado correctamente."
              : "Productos vinculados correctamente.",
          );
        },
        onError: (error) => {
          const mapped = getMappedError(error as ApiErrorResponse);
          onRequestError?.(
            mapped.description || "No se pudo vincular el producto.",
          );
        },
      },
    );
  };

  const isLoading =
    isOpen && (isPending || isFetching || UpdateSupplier.isPending);
  const effectiveUsageType = productUsageType ?? "Operational";

  return (
    <>
      {isLoading && <Loader title="Cargando productos del proveedor..." />}

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Productos del proveedor"
        variant="form"
        size="5xl"
        description={`Catálogo vinculado a ${supplierName}`}
      >
        <div className="flex min-w-0 flex-col gap-4">
          <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
            onSubmit={(event) => {
              event.preventDefault();
              handleApplyFilters();
            }}
          >
            <InputText
              label="Código"
              placeholder="Ej. ALP-01-001"
              className={inputClassName}
              labelClassName={labelClassName}
              value={draftFilters.code}
              onChange={(event) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  code: event.target.value,
                }))
              }
            />

            <InputText
              label="Producto"
              placeholder="Ej. Filtro, Aceite..."
              className={inputClassName}
              labelClassName={labelClassName}
              value={draftFilters.product_name}
              onChange={(event) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  product_name: event.target.value,
                }))
              }
            />

            <Dropdown
              label="Unidad de medida"
              placeholder="Seleccione..."
              appearance="dark"
              options={unitOptions}
              value={draftFilters.unit_measure_id}
              onChange={(value) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  unit_measure_id:
                    value === null || value === undefined || value === ""
                      ? null
                      : String(value),
                }))
              }
              className={dropdownClassName}
              labelClassName={labelClassName}
              valueClassName={labelClassName}
              disabled={GetUnitMeasurements.isPending}
            />

            <Button
              type="submit"
              size="giant"
              label="Aplicar filtros"
              className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            />

            <Button
              type="button"
              size="giant"
              label="Limpiar filtros"
              onClick={handleClearFilters}
              className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
            />
          </form>

          {canAssociate && (
            <div className="flex justify-end">
              <Button
                type="button"
                size="medium"
                label="Vincular productos"
                icon={<PlusIcon size={16} />}
                className="text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                onClick={() => setIsSelectProductOpen(true)}
              />
            </div>
          )}

          <div className="min-w-0 overflow-x-auto">
            <DataTable
              title="Productos vinculados"
              data={products}
              columns={productColumns}
              pagination={
                <Pagination
                  currentPage={appliedFilters.page_number}
                  pageSize={PAGE_SIZE}
                  totalRecords={totalRecords}
                  onPageChange={handlePageChange}
                  disabled={isFetching}
                />
              }
            />
          </div>
        </div>
      </Modal>

      <ProductPriceEditModal
        isOpen={isPriceEditOpen}
        onClose={() => {
          setIsPriceEditOpen(false);
          setSelectedProduct(null);
        }}
        productId={selectedProduct?.product_id ?? ""}
        supplierId={supplierId}
        counterpartLabel={
          selectedProduct
            ? `Producto: ${
                selectedProduct.code
                  ? `${selectedProduct.code} · ${selectedProduct.product_name}`
                  : selectedProduct.product_name
              }`
            : undefined
        }
        initial={
          selectedProduct
            ? {
                unit_price: selectedProduct.unit_price,
                currency: selectedProduct.currency,
                unit_measure_id: selectedProduct.unit_measure_id,
                tier_prices: selectedProduct.tier_prices,
              }
            : null
        }
        updateVia="supplier"
        onRequestSuccess={(message) => {
          setIsPriceEditOpen(false);
          setSelectedProduct(null);
          onRequestSuccess?.(message);
        }}
        onRequestError={onRequestError}
      />

      <ProductPriceHistoryModal
        isOpen={isPriceHistoryOpen}
        onClose={() => {
          setIsPriceHistoryOpen(false);
          setSelectedProduct(null);
        }}
        productId={selectedProduct?.product_id ?? ""}
        supplierId={supplierId}
        supplierLabel={
          selectedProduct
            ? selectedProduct.code
              ? `${selectedProduct.code} · ${selectedProduct.product_name}`
              : selectedProduct.product_name
            : "—"
        }
        currency={selectedProduct?.currency ?? "USD"}
      />

      {canAssociate ? (
        <SelectProductModal
          isOpen={isSelectProductOpen}
          onClose={() => setIsSelectProductOpen(false)}
          onSelect={handleAssociateProducts}
          selectionType="multiple"
          excludeProductIds={linkedProductIds}
          productUsageType={effectiveUsageType}
          categoryType={effectiveUsageType}
          title="Vincular productos"
          description={`Seleccione los productos operacionales que desea vincular a ${supplierName}.`}
          confirmLabel="Vincular productos"
        />
      ) : null}

      <ConfirmModal
        type="DELETE"
        variant="warning"
        title={`¿Está seguro que desea quitar el vínculo con el producto${pendingUnlinkLabel ? ` (${pendingUnlinkLabel})` : ""}?`}
        isOpen={Boolean(pendingUnlink)}
        handleFinalAction={(actionType) => {
          if (actionType === "DELETE") handleConfirmUnlink();
        }}
        onClose={handleCloseUnlinkConfirm}
        buttonActionLabel="Quitar vínculo"
        buttonActionClass={deleteButtonClass}
        buttonCancelClass={cancelButtonClass}
        isLoading={isUnlinking}
        disabled={isUnlinking}
      />
    </>
  );
};
