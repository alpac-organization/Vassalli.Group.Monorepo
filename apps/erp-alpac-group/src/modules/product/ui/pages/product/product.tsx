import {
  Alert,
  Button,
  ContextMenu,
  DataTable,
  Dropdown,
  Pagination,
  AnimatedAlertWrapper,
  type TableColumn,
  Badges,
} from "@alpac/design-system";
import { BlocksIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";

import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { contextMenuButton } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles";
import { CreateProductModal } from "@app/modules/product/ui/views/create-product-modal/create-product-modal";
import { ProductDetailsModal } from "@app/modules/product/ui/views/product-details-modal/product-details-modal";
import { ProductSuppliersModal } from "@app/modules/product/ui/views/product-suppliers-modal/product-suppliers-modal";
import { dropdownClassName, labelClassName } from "../../views/product-price-edit-modal/constants/product-price.constants";

import type { GetProductRequest } from "@app/modules/product/domain/ApiContract/Requests/product/get-product.request";
import type { GetProductResponse } from "@app/modules/product/domain/ApiContract/Responses/product/get-product.response";
import type { GetProductCategoryResponse } from "@app/modules/product/domain/ApiContract/Responses/product-category/get-product-category.response";
import { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import { ProductStatus } from "@app/core/enums/product-status.enum";
import { RoleEnum } from "@app/core/enums/role.enum";

const PAGE_SIZE = 5;

export const Product = () => {
   const { companyId, moduleCode, role } = useUserStore();
   const canCreateProduct =
      role === RoleEnum.ADMINISTRATOR || role === RoleEnum.MANAGER;
   const {
      alertState,
      handleCloseAlert,
      handleRequestError,
      handleRequestSuccess,
   } = useAlertState();

   const [isProductFormOpen, setIsProductFormOpen] = useState(false);
   const [isProductDetailsOpen, setIsProductDetailsOpen] = useState(false);
   const [isProductSuppliersOpen, setIsProductSuppliersOpen] = useState(false);

   const [productToEdit, setProductToEdit] = useState<GetProductResponse | null>(null);
   const [selectedProduct, setSelectedProduct] = useState<GetProductResponse | null>(null);

   const [categoryId, setCategoryId] = useState("");
   const [filters, setFilters] = useState<GetProductRequest>({
      company_id: companyId,
      module_code: moduleCode,
      category_product_id: "",
      page_number: 1,
      page_size: PAGE_SIZE,
   });

	const { GetProductCategories, GetProducts, DeleteProduct } = useProduct({
      getProductPayload: {
         ...filters,
         company_id:         companyId,
         module_code:        moduleCode,
         product_usage_type: "Administrative",

         page_size: PAGE_SIZE,
      },
      getProductCategoryPayload: {
         company_id: companyId,
         module_code: moduleCode,
      },
   });

   const { data: productsData } = GetProducts;

   const totalRecords = GetProducts.data?.total ?? 0;
   const currentPage = filters.page_number ?? 1;
   const isLoadingProducts = GetProducts.isPending || GetProducts.isFetching;

   const productCategories = useMemo(() => {
      if (
         !GetProductCategories.data ||
         !Array.isArray(GetProductCategories.data)
      ) {
         return [];
      }

      const categories: GetProductCategoryResponse[] = GetProductCategories.data;
      
      return categories.map((item) => ({
         value: item.category_id,
         label: item.name,
      }));
   }, [GetProductCategories.data]);

   const handleApplyFilters = () => {
      setFilters({
         company_id: companyId,
         module_code: moduleCode,
         category_product_id: categoryId || "",
         page_number: 1,
         page_size: PAGE_SIZE,
      });
   };

   const handleClearFilters = () => {
      setCategoryId("");
      setFilters({
         company_id: companyId,
         module_code: moduleCode,
         category_product_id: "",
         page_number: 1,
         page_size: PAGE_SIZE,
      });
   };

   const handlePageChange = useCallback((page: number) => {
      setFilters((prev) => ({
         ...prev,
         page_number: page,
         page_size: PAGE_SIZE,
      }));
   }, []);

   const onViewDetails = (row: GetProductResponse) => {
      setSelectedProduct(row);
      setIsProductDetailsOpen(true);
   };

   const onViewSuppliers = (row: GetProductResponse) => {
      setSelectedProduct(row);
      setIsProductSuppliersOpen(true);
   };

   const onEditProduct = (row: GetProductResponse) => {
      setProductToEdit(row);
      setIsProductFormOpen(true);
   };

	const onDeleteProduct = (row: GetProductResponse) => {
		if (!window.confirm("¿Está seguro de dar de baja este producto?")) return;
		DeleteProduct.mutate({
			company_id: companyId,
			module_code: moduleCode,
			product_id: row.product_id,
		});
	};

	const onOpenCreateProduct = () => {
		setProductToEdit(null);
		setIsProductFormOpen(true);
	};

   const onCloseProductForm = () => {
      setIsProductFormOpen(false);
      setProductToEdit(null);
   };

   const columnConfig: TableColumn<GetProductResponse>[] = useMemo(
      () => [
         {
            key: "code",
            label: "Código"
         },
         { 
            key: "product_name", 
            label: "Nombre Producto" 
         },
         {
            key: "category",
            label: "Categoría producto",
            render: (row) => {
               return (
                  <Badges 
                     color="info"
                     className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
                     label={row.category.name}
                  />
               )
            }
         },
         {
            key: "usage_type",
            label: "Tipo de uso",
            render: (row) => {
               return (
                  <Badges
                     color="info"
                     className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
                     label={ProductUsageType[row.usage_type].label}
                  />
               )
            },
         },
         {
            key: "is_active",
            label: "Estado",
            render: (row) => (
               <Badges
                  label={ProductStatus[row.product_status].label}
                  color={
                     row.product_status === "Active"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                        : "bg-[#722F37]/15 text-[#722F37] dark:bg-[#5c1a22]/45 dark:text-[#e8a0a8]"
                  }
               />
            ),
         },
         {
            key: "actions",
            label: "Acciones",
            render: (row) => (
               <ContextMenu
                  triggerClassName={contextMenuButton}
                  items={[
                     { label: "Ver detalle", onClick: () => onViewDetails(row) },
                     ...(row.is_active
                        ? [{ label: "Editar", onClick: () => onEditProduct(row) }]
                        : []),
                     { label: "Eliminar", onClick: () => onDeleteProduct(row) },
                     {
                        label: "Ver proveedores",
                        onClick: () => onViewSuppliers(row),
                     },
                  ]}
               />
            ),
         },
      ], [],
   );

   return (
      <div className="flex flex-col gap-4">
         
         {
            isLoadingProducts && <Loader title="Cargando productos..." />
         }

         {canCreateProduct && (
            <div className="w-full flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-start">
               <Button
                  type="button"
                  size="giant"
                  label="Registrar Producto"
                  icon={<BlocksIcon size={20} />}
                  className="w-full! md:w-auto! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  onClick={onOpenCreateProduct}
               />
            </div>
         )}

         <div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
         <div className="flex flex-col justify-center">
            <h3 className="p-0! m-0!">Filtros</h3>
            <small className="text-gray-500 dark:text-gray-300">
               Filtre la lista de productos
            </small>
         </div>
         </div>

         <form
            onSubmit={(evt) => {
               evt.preventDefault();
               handleApplyFilters();
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end"
         >
            <Dropdown
               label="Categoría"
               placeholder={
                  GetProductCategories.isPending || GetProductCategories.isFetching
                  ? "Cargando categorías..."
                  : "Seleccione..."
               }
               appearance="dark"
               options={productCategories}
               value={categoryId}
               onChange={(value) => setCategoryId(String(value ?? ""))}
               className={dropdownClassName}
               labelClassName={labelClassName}
               valueClassName={labelClassName}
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

         <div className="flex flex-col">
            <DataTable
               title="Lista de productos"
               data={productsData?.data ?? []}
               columns={columnConfig}
               pagination={
                  <Pagination
                     currentPage={currentPage}
                     pageSize={PAGE_SIZE}
                     totalRecords={totalRecords}
                     onPageChange={handlePageChange}
                     disabled={GetProducts.isFetching}
                  />
               }
            />
         </div>

         <CreateProductModal
            typeProductToRegister="Administrative"
            isOpen={isProductFormOpen}
            onClose={onCloseProductForm}
            selectedProduct={productToEdit}
            onRequestSuccess={handleRequestSuccess}
            onRequestError={handleRequestError}
         />
         
         <ProductDetailsModal
            isOpen={isProductDetailsOpen}
            onClose={() => {
               setIsProductDetailsOpen(false);
               setSelectedProduct(null);
            }}
            selectedProduct={selectedProduct}
         />

         <ProductSuppliersModal
            isOpen={isProductSuppliersOpen}
            onClose={() => {
               setIsProductSuppliersOpen(false);
               setSelectedProduct(null);
            }}
            selectedProduct={selectedProduct}
            onRequestSuccess={handleRequestSuccess}
            onRequestError={handleRequestError}
         />

         <AnimatedAlertWrapper open={alertState?.open ?? false}>
            <Alert
               type={alertState?.type ?? "error"}
               title={alertState?.title}
               message={alertState?.message ?? ""}
               onClose={handleCloseAlert}
            />
         </AnimatedAlertWrapper>
      </div>
   );
};
