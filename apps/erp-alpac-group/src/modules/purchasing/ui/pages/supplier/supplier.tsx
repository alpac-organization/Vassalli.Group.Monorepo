import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { Alert, AnimatedAlertWrapper, Button } from "@alpac/design-system";
import { PackagePlusIcon } from "lucide-react";
import { RoleEnum } from "@app/core/enums/role.enum";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetProductResponse } from "@app/modules/product/domain/ApiContract/Responses/product/get-product.response";
import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";
import {
  useSupplier,
  useSuppliersList,
} from "@app/modules/purchasing/ui/hooks/supplier/useSupplier";
import { SupplierFilters } from "@app/modules/purchasing/ui/pages/supplier/components/supplier-filters/supplier-filters";
import { SupplierTable } from "@app/modules/purchasing/ui/pages/supplier/components/supplier-table/supplier-table";
import { useDeferredUnmount } from "@app/modules/purchasing/ui/pages/supplier/hooks/use-deferred-unmount";
import type {
  SupplierFilterValues,
  SupplierListFilters,
  SupplierProps,
} from "@app/modules/purchasing/ui/pages/supplier/supplier.types";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { readPagedRows } from "@app/shared/utils/paged-response.utils";

const PAGE_SIZE = 5;

const EMPTY_SUPPLIERS: GetSuppliersResponse[] = [];

const addSupplierIcon = <PackagePlusIcon size={20} />;

const initialFilters: SupplierListFilters = { page_number: 1 };

const SupplierModal = lazy(() =>
  import("./components/supplier-modal/supplier-modal").then((module) => ({
    default: module.SupplierModal,
  })),
);

const SupplierDetailsModal = lazy(() =>
  import("./components/supplier-details-modal/supplier-details-modal").then(
    (module) => ({
      default: module.SupplierDetailsModal,
    }),
  ),
);

const SupplierExclusiveStatusModal = lazy(() =>
  import(
    "./components/supplier-exclusive-status-modal/supplier-exclusive-status-modal"
  ).then((module) => ({
    default: module.SupplierExclusiveStatusModal,
  })),
);

const SupplierProductsModal = lazy(() =>
  import("./components/supplier-products-modal/supplier-products-modal").then(
    (module) => ({
      default: module.SupplierProductsModal,
    }),
  ),
);

const SelectProductModal = lazy(() =>
  import(
    "@app/modules/product/ui/views/select-product-modal/select-product-modal"
  ).then((module) => ({
    default: module.SelectProductModal,
  })),
);

let supplierModalPreloaded = false;

const preloadSupplierModal = () => {
  if (supplierModalPreloaded) return;
  supplierModalPreloaded = true;
  void import("./components/supplier-modal/supplier-modal");
};

export const Supplier = ({
  productUsageType = "Administrative",
}: SupplierProps = {}) => {
  const companyId = useUserStore((state) => state.companyId);
  const moduleCode = useUserStore((state) => state.moduleCode);
  const role = useUserStore((state) => state.role);
  const isAdministrator = role === RoleEnum.ADMINISTRATOR;
  const canLinkOperationalProducts =
    productUsageType === "Operational" &&
    (role === RoleEnum.ADMINISTRATOR || role === RoleEnum.MANAGER);

  const { getMappedError } = useMappedError();

  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isSupplierDetailModalOpen, setIsSupplierDetailModalOpen] =
    useState(false);
  const [isExclusiveStatusModalOpen, setIsExclusiveStatusModalOpen] =
    useState(false);
  const [isSupplierProductsModalOpen, setIsSupplierProductsModalOpen] =
    useState(false);
  const [isLinkProductsModalOpen, setIsLinkProductsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] =
    useState<GetSuppliersResponse | null>(null);
  const [filters, setFilters] = useState<SupplierListFilters>(initialFilters);

  const {
    alertState,
    handleCloseAlert,
    handleRequestError,
    handleRequestSuccess,
  } = useAlertState();

  const suppliersQueryFilters = useMemo(
    () => ({
      ...filters,
      company_id: companyId,
      module_code: moduleCode,
      page_size: PAGE_SIZE,
    }),
    [companyId, filters, moduleCode],
  );

  const suppliersQuery = useSuppliersList(suppliersQueryFilters);
  const suppliers = suppliersQuery.data?.data ?? EMPTY_SUPPLIERS;
  const totalRecords = suppliersQuery.data?.total ?? 0;
  const currentPage = filters.page_number;

  const { GetSupplierDetails: GetLinkedSupplierDetails, UpdateSupplier } =
    useSupplier({
      supplierDetailFilters:
        isLinkProductsModalOpen && selectedSupplier?.supplier_id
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

  const linkedProductIds = useMemo(
    () =>
      readPagedRows(GetLinkedSupplierDetails.data?.products)
        .rows.map((product) => product.product_id)
        .filter(Boolean),
    [GetLinkedSupplierDetails.data?.products],
  );

  const shouldRenderSupplierModal = useDeferredUnmount(isSupplierModalOpen);
  const shouldRenderSupplierDetailModal = useDeferredUnmount(
    isSupplierDetailModalOpen,
  );
  const shouldRenderExclusiveStatusModal = useDeferredUnmount(
    isExclusiveStatusModalOpen,
  );
  const shouldRenderSupplierProductsModal = useDeferredUnmount(
    isSupplierProductsModalOpen,
  );
  const shouldRenderLinkProductsModal = useDeferredUnmount(
    isLinkProductsModalOpen,
  );

  const handleApplyFilters = useCallback((next: SupplierFilterValues) => {
    setFilters({
      page_number: 1,
      ...next,
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setFilters((current) => ({
      ...current,
      page_number: page,
    }));
  }, []);

  const openCreateSupplier = useCallback(() => {
    setSelectedSupplier(null);
    setIsSupplierModalOpen(true);
  }, []);

  const onEditSupplier = useCallback((row: GetSuppliersResponse) => {
    setSelectedSupplier(row);
    setIsSupplierModalOpen(true);
  }, []);

  const onViewDetails = useCallback((row: GetSuppliersResponse) => {
    setSelectedSupplier(row);
    setIsSupplierDetailModalOpen(true);
  }, []);

  const onManageExclusivity = useCallback((row: GetSuppliersResponse) => {
    setSelectedSupplier(row);
    setIsExclusiveStatusModalOpen(true);
  }, []);

  const onViewProducts = useCallback((row: GetSuppliersResponse) => {
    setSelectedSupplier(row);
    setIsSupplierProductsModalOpen(true);
  }, []);

  const onLinkProducts = useCallback((row: GetSuppliersResponse) => {
    setSelectedSupplier(row);
    setIsLinkProductsModalOpen(true);
  }, []);

  const closeSupplierModal = useCallback(() => {
    setIsSupplierModalOpen(false);
    setSelectedSupplier(null);
  }, []);

  const closeSupplierDetailModal = useCallback(() => {
    setIsSupplierDetailModalOpen(false);
    setSelectedSupplier(null);
  }, []);

  const closeExclusiveStatusModal = useCallback(() => {
    setIsExclusiveStatusModalOpen(false);
    setSelectedSupplier(null);
  }, []);

  const closeSupplierProductsModal = useCallback(() => {
    setIsSupplierProductsModalOpen(false);
    setSelectedSupplier(null);
  }, []);

  const closeLinkProductsModal = useCallback(() => {
    setIsLinkProductsModalOpen(false);
    setSelectedSupplier(null);
  }, []);

  const handleLinkProducts = useCallback(
    (selected: GetProductResponse[]) => {
      if (!selectedSupplier?.supplier_id) return;

      const alreadyLinked = new Set(linkedProductIds);
      const newProducts = selected.filter(
        (product) => !alreadyLinked.has(product.product_id),
      );

      if (newProducts.length === 0) {
        closeLinkProductsModal();
        return;
      }

      UpdateSupplier.mutate(
        {
          company_id: companyId,
          module_code: moduleCode,
          supplier_id: selectedSupplier.supplier_id,
          products: newProducts.map((product) => ({
            product_id: product.product_id,
            unit_price: 0,
            tier_prices: [],
          })),
        },
        {
          onSuccess: () => {
            closeLinkProductsModal();
            handleRequestSuccess(
              newProducts.length === 1
                ? "Producto vinculado correctamente."
                : "Productos vinculados correctamente.",
            );
          },
          onError: (error) => {
            const mapped = getMappedError(error as ApiErrorResponse);
            handleRequestError(
              mapped.description || "No se pudo vincular el producto.",
            );
          },
        },
      );
    },
    [
      closeLinkProductsModal,
      companyId,
      getMappedError,
      handleRequestError,
      handleRequestSuccess,
      linkedProductIds,
      moduleCode,
      selectedSupplier,
      UpdateSupplier,
    ],
  );

  const handleExclusiveStatusSuccess = useCallback(
    (message: string) => {
      setIsExclusiveStatusModalOpen(false);
      setSelectedSupplier(null);
      handleRequestSuccess(message);
    },
    [handleRequestSuccess],
  );

  const selectedSupplierLabel =
    selectedSupplier?.commercial_name?.trim() ||
    selectedSupplier?.supplier_legal_name ||
    "el proveedor";

  return (
    <div className="flex flex-col gap-4">
      {suppliersQuery.isPending || UpdateSupplier.isPending ? (
        <Loader
          title={
            UpdateSupplier.isPending
              ? "Vinculando productos..."
              : "Cargando proveedores..."
          }
        />
      ) : null}

      <div className="w-full flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-start">
        <div
          className="w-full md:w-auto"
          onMouseEnter={preloadSupplierModal}
          onFocusCapture={preloadSupplierModal}
        >
          <Button
            type="button"
            size="giant"
            label="Agregar Proveedor"
            icon={addSupplierIcon}
            className="w-full! md:w-auto! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            onClick={openCreateSupplier}
          />
        </div>
      </div>

      <SupplierFilters
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        shortcutsDisabled={
          isSupplierModalOpen ||
          isSupplierDetailModalOpen ||
          isExclusiveStatusModalOpen ||
          isSupplierProductsModalOpen ||
          isLinkProductsModalOpen
        }
      />

      <SupplierTable
        suppliers={suppliers}
        totalRecords={totalRecords}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
        isFetching={suppliersQuery.isFetching}
        isAdministrator={isAdministrator}
        onPageChange={handlePageChange}
        onEdit={onEditSupplier}
        onViewDetails={onViewDetails}
        onViewProducts={onViewProducts}
        onLinkProducts={canLinkOperationalProducts ? onLinkProducts : undefined}
        onManageExclusivity={onManageExclusivity}
      />

      <Suspense fallback={<Loader title="Cargando..." />}>
        {shouldRenderSupplierModal ? (
          <SupplierModal
            isOpen={isSupplierModalOpen}
            onClose={closeSupplierModal}
            onSubmit={closeSupplierModal}
            onRequestSuccess={handleRequestSuccess}
            onRequestError={handleRequestError}
            selectedSupplier={selectedSupplier}
            productUsageType={productUsageType}
          />
        ) : null}

        {shouldRenderSupplierDetailModal ? (
          <SupplierDetailsModal
            isOpen={isSupplierDetailModalOpen}
            onClose={closeSupplierDetailModal}
            selectedSupplier={selectedSupplier}
          />
        ) : null}

        {shouldRenderExclusiveStatusModal ? (
          <SupplierExclusiveStatusModal
            isOpen={isExclusiveStatusModalOpen}
            onClose={closeExclusiveStatusModal}
            selectedSupplier={selectedSupplier}
            onRequestSuccess={handleExclusiveStatusSuccess}
            onRequestError={handleRequestError}
          />
        ) : null}

        {shouldRenderSupplierProductsModal ? (
          <SupplierProductsModal
            isOpen={isSupplierProductsModalOpen}
            onClose={closeSupplierProductsModal}
            selectedSupplier={selectedSupplier}
            productUsageType={productUsageType}
            canAssociate={canLinkOperationalProducts}
            onRequestSuccess={handleRequestSuccess}
            onRequestError={handleRequestError}
          />
        ) : null}

        {shouldRenderLinkProductsModal ? (
          <SelectProductModal
            isOpen={isLinkProductsModalOpen}
            onClose={closeLinkProductsModal}
            onSelect={handleLinkProducts}
            selectionType="multiple"
            excludeProductIds={linkedProductIds}
            productUsageType={productUsageType}
            categoryType={productUsageType}
            title="Vincular productos operacionales"
            description={`Seleccione los productos operacionales que desea vincular a ${selectedSupplierLabel}.`}
            confirmLabel="Vincular productos"
          />
        ) : null}
      </Suspense>

      <AnimatedAlertWrapper open={alertState?.open ?? false}>
        {alertState ? (
          <Alert
            type={alertState.type}
            title={alertState.title}
            message={alertState.message}
            onClose={handleCloseAlert}
          />
        ) : null}
      </AnimatedAlertWrapper>
    </div>
  );
};
