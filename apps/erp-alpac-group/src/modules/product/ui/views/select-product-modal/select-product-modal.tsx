import { useCallback, useMemo, useState, type FormEvent } from "react";

import {
	Button,
	Checkbox,
	DataTable,
	Dropdown,
	InputText,
	Modal,
	Pagination,
	RadioButton,
	type TableColumn,
} from "@alpac/design-system";

import type {
	SelectableCatalogProduct,
	SelectProductModalProps,
} from "./select-product-modal.types";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { Loader } from "@app/shared/components/loaders/loader";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import {
	buildProductListFilters,
	SELECT_PRODUCT_PAGE_SIZE,
} from "@app/modules/product/ui/views/select-product-modal/select-product-modal.utils";

import type { GetProductRequest } from "@app/modules/product/domain/ApiContract/Requests/product/get-product.request";
import type { GetProductResponse } from "@app/modules/product/domain/ApiContract/Responses/product/get-product.response";
import type { GetProductCategoryResponse } from "@app/modules/product/domain/ApiContract/Responses/product-category/get-product-category.response";

const primaryButtonClassName   = "text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName = "text-[15px]! rounded-md! text-slate-500! hover:bg-slate-200! bg-slate-500! dark:bg-slate-700! dark:text-slate-300! dark:hover:bg-slate-600!";

function normalizeProducts(data: GetProductResponse | GetProductResponse[] | null | undefined): SelectableCatalogProduct[] {
	if (!data) return [];
	if (Array.isArray(data)) return data;
	if ("product_id" in data) return [data];
	return [];
}

export function SelectProductModal({
	isOpen,
	onClose,
	onSelect,
	selectionType = "single",
	excludeProductIds = [],
	title,
	description,
	confirmLabel,
	productUsageType,
	categoryType,
	costCenterId,
	branchId,
}: SelectProductModalProps) {

	const { companyId, moduleCode } = useUserStore();
	const normalizedCostCenterId = costCenterId?.trim() || undefined;
	const normalizedBranchId = branchId?.trim() || undefined;
	const effectiveCategoryType =
		categoryType ??
		(productUsageType === "Operational"
			? "Operational"
			: productUsageType === "Administrative"
				? "Administrative"
				: undefined);

	const scopeOverrides = useMemo<Partial<GetProductRequest>>(
		() => ({
			...(normalizedCostCenterId ? { cost_center_id: normalizedCostCenterId } : {}),
			...(normalizedBranchId ? { branch_id: normalizedBranchId } : {}),
		}),
		[normalizedCostCenterId, normalizedBranchId],
	);

	const [error, setError] = useState("");
	const [pageNumber, setPageNumber] = useState(1);
	const [categoryId, setCategoryId] = useState("");
	const [productName, setProductName] = useState("");
	const [productCode, setProductCode] = useState("");
	const [tempSelected, setTempSelected] = useState<SelectableCatalogProduct | null>(null);
	const [tempSelectedMultiple, setTempSelectedMultiple] = useState<SelectableCatalogProduct[]>([]);

	const [filters, setFilters] = useState<GetProductRequest>(() =>
		buildProductListFilters(companyId, moduleCode, productUsageType, scopeOverrides),
	);
	
	const [listSession, setListSession] = useState({
		isOpen,
		companyId,
		moduleCode,
		productUsageType,
		effectiveCategoryType,
		normalizedCostCenterId,
		normalizedBranchId,
	});

	const sessionMatches =
		listSession.isOpen === isOpen &&
		listSession.companyId === companyId &&
		listSession.moduleCode === moduleCode &&
		listSession.productUsageType === productUsageType &&
		listSession.effectiveCategoryType === effectiveCategoryType &&
		listSession.normalizedCostCenterId === normalizedCostCenterId &&
		listSession.normalizedBranchId === normalizedBranchId;

	let activeFilters = filters;

	if (!sessionMatches) {
		const scopeChanged =
			listSession.productUsageType !== productUsageType ||
			listSession.effectiveCategoryType !== effectiveCategoryType ||
			listSession.normalizedCostCenterId !== normalizedCostCenterId ||
			listSession.normalizedBranchId !== normalizedBranchId;
		const shouldResetQuery =
			isOpen &&
			(scopeChanged ||
				!listSession.isOpen ||
				listSession.companyId !== companyId ||
				listSession.moduleCode !== moduleCode);

		setListSession({
			isOpen,
			companyId,
			moduleCode,
			productUsageType,
			effectiveCategoryType,
			normalizedCostCenterId,
			normalizedBranchId,
		});

		if (!isOpen) {
			setError("");
			setPageNumber(1);
			setTempSelected(null);
			setTempSelectedMultiple([]);
		}

		if (shouldResetQuery) {
			const nextFilters = buildProductListFilters(
				companyId,
				moduleCode,
				productUsageType,
				scopeOverrides,
			);
			activeFilters = nextFilters;
			setCategoryId("");
			setProductName("");
			setProductCode("");
			setPageNumber(1);
			setTempSelected(null);
			setTempSelectedMultiple([]);
			setFilters(nextFilters);
		}
	}

	const excludedIds = useMemo(
		() => new Set(excludeProductIds.filter(Boolean)),
		[excludeProductIds],
	);

	const { GetProductCategories, GetProducts } = useProduct({
		getProductPayload: isOpen ? activeFilters : undefined,
		getProductCategoryPayload: isOpen
			? {
					company_id: companyId,
					module_code: moduleCode,
					...(effectiveCategoryType
						? { category_type: effectiveCategoryType }
						: {}),
				}
			: undefined,
	});

	const productCategories = useMemo(() => {
		if (!GetProductCategories.data || !Array.isArray(GetProductCategories.data)) return []
		const categories: GetProductCategoryResponse[] = GetProductCategories.data;
		return categories.map(item => {
			return {
				value: item.category_id,
				label: item.name
			}
		})
	}, [GetProductCategories.data]);

	const registeredProducts = useMemo(() => {

		const products = normalizeProducts(
			GetProducts.data?.data as
			| GetProductResponse
			| GetProductResponse[]
			| null
			| undefined,
		);

		return products.filter((product) => {
			if (excludedIds.has(product.product_id)) return false;

			if (
				productUsageType === "Operational" &&
				normalizedCostCenterId &&
				product.cost_center_information?.cost_center_id &&
				product.cost_center_information.cost_center_id !== normalizedCostCenterId
			) {
				return false;
			}

			return true;
		});

	}, [GetProducts.data, excludedIds, productUsageType, normalizedCostCenterId]);

	const totalRecords = useMemo(() => {
		return GetProducts.data?.total ?? 0
	}, [GetProducts.data]);

	const onApplyFilters = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setPageNumber(1);
		setFilters(
			buildProductListFilters(companyId, moduleCode, productUsageType, {
				...scopeOverrides,
				category_product_id: categoryId || "",
				product_name: productName.trim() || undefined,
				product_code: productCode.trim() || undefined,
				page_number: 1,
			}),
		);
	};

	const handlePageChange = useCallback((page: number) => {
		setPageNumber(page);
		setFilters((prev) => ({
			...prev,
			page_number: page,
			page_size: SELECT_PRODUCT_PAGE_SIZE,
		}));
	}, []);

	const handleClose = () => {
		setError("");
		setPageNumber(1);
		setCategoryId("");
		setProductName("");
		setProductCode("");
		setTempSelected(null);
		setTempSelectedMultiple([]);
		onClose();
	};

	const handleToggleMultipleSelection = useCallback(
		(product: SelectableCatalogProduct) => {
			setError("");
			setTempSelectedMultiple((prev) => {
				const alreadySelected = prev.some(
					(item) => item.product_id === product.product_id,
				);

				if (alreadySelected) {
					return prev.filter((item) => item.product_id !== product.product_id);
				}

				return [...prev, product];
			});
		},
		[],
	);

	const handleConfirm = () => {
		if (selectionType === "multiple") {
			if (tempSelectedMultiple.length === 0) {
				setError("Seleccione al menos un producto registrado.");
				return;
			}

			onSelect(tempSelectedMultiple);
			handleClose();
			return;
		}

		if (!tempSelected) {
			setError("Seleccione un producto registrado.");
			return;
		}

		onSelect([tempSelected]);
		handleClose();
	};

	const onClearFilters = () => {
		setCategoryId("");
		setProductName("");
		setProductCode("");
		setPageNumber(1);
		setFilters(
			buildProductListFilters(
				companyId,
				moduleCode,
				productUsageType,
				scopeOverrides,
			),
		);
	};

	const columnConfig: TableColumn<SelectableCatalogProduct>[] = useMemo(() => {
		const baseColumns: TableColumn<SelectableCatalogProduct>[] = [
			{
				key: "select",
				label: "",
				render: (row) => {
					return selectionType === "single" ? (
						<RadioButton
							name="select-product-single"
							checked={tempSelected?.product_id === row.product_id}
							onChange={() => {
								setError("");
								setTempSelected(row);
							}}
							aria-label={`Seleccionar ${row.product_name}`}
						/>
					) : (
						<Checkbox
							name="select-product-multiple"
							checked={tempSelectedMultiple.some(
								(item) => item.product_id === row.product_id,
							)}
							onChange={() => handleToggleMultipleSelection(row)}
							aria-label={`Seleccionar ${row.product_name}`}
						/>
					);
				},
			},
			{
				key: "code",
				label: "Codigo Producto",
			},
			{ key: "product_name", label: "Producto" },
			{
				key: "category",
				label: "Categoría",
				render: (row) => row.category?.name ?? "—",
			},
		];

		if (productUsageType === "Operational") {
			baseColumns.push({
				key: "cost_center_name",
				label: "Centro Costo",
				render: (row) => row.cost_center_information?.cost_center_name ?? "—",
			});
		}

		return baseColumns;
	}, [
		selectionType,
		tempSelected,
		tempSelectedMultiple,
		handleToggleMultipleSelection,
		productUsageType,
	]);

	const isLoadingProducts = GetProducts.isPending || GetProducts.isFetching;

	const isConfirmDisabled =
		isLoadingProducts ||
		registeredProducts.length === 0 ||
		(selectionType === "multiple"
			? tempSelectedMultiple.length === 0
			: !tempSelected);

	const selectedCount =
		selectionType === "multiple"
			? tempSelectedMultiple.length
			: tempSelected
				? 1
				: 0;

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleClose}
			variant="form"
			size="5xl"
			title={title ?? "Seleccionar producto"}
			description={
				description ??
				(selectionType === "multiple"
					? "Elija uno o más productos registrados para agregarlos a la cotización."
					: "Elija un producto registrado para agregarlo a la cotización.")
			}
		>
			{isLoadingProducts && <Loader title="Cargando productos..." />}

			<div className="flex flex-col gap-6">
				{error ? (
					<p className="m-0 text-sm text-red-500 dark:text-red-400">{error}</p>
				) : null}

				<div className="w-full min-w-0">
					<form
						onSubmit={onApplyFilters}
						className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 sm:items-end sm:gap-4"
					>
						<InputText
							label="Nombre del producto"
							placeholder="Ej. Filtro, Aceite..."
							labelClassName="text-black! dark:text-white!"
							className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!"
							value={productName}
							onChange={(event) => setProductName(event.target.value)}
						/>

						<InputText
							label="Código"
							placeholder="Ej. ALP-01-001"
							labelClassName="text-black! dark:text-white!"
							className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!"
							value={productCode}
							onChange={(event) => setProductCode(event.target.value)}
						/>

						<Dropdown
							value={categoryId}
							onChange={(value) => setCategoryId(String(value ?? ""))}
							label="Filtrar por Categoría"
							placeholder="Seleccione una categoría"
							appearance="dark"
							labelClassName="text-black! dark:text-white!"
							valueClassName="text-black! dark:text-white!"
							className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
							options={productCategories ?? []}
						/>

						<Button
							type="submit"
							size="giant"
							disabled={false}
							className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
							label="Aplicar filtros"
						/>
						<Button
							type="button"
							size="giant"
							className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
							label="Limpiar filtros"
							onClick={onClearFilters}
						/>
					</form>
				</div>

				<DataTable
					title={
						selectedCount > 0
							? `Productos (${selectedCount} ${selectedCount === 1 ? "seleccionado" : "seleccionados"})`
							: "Productos"
					}
					data={registeredProducts}
					columns={columnConfig}
					pagination={
						<Pagination
							currentPage={pageNumber}
							pageSize={SELECT_PRODUCT_PAGE_SIZE}
							totalRecords={totalRecords}
							onPageChange={handlePageChange}
						/>
					}
				/>

				<div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
					<Button
						type="button"
						size="giant"
						label="Cancelar"
						className={`${secondaryButtonClassName} w-full! sm:w-auto!`}
						onClick={handleClose}
					/>
					<Button
						type="button"
						size="giant"
						label={confirmLabel ?? "Agregar a la lista"}
						disabled={isConfirmDisabled}
						className={`${primaryButtonClassName} w-full! sm:w-auto!`}
						onClick={handleConfirm}
					/>
				</div>
			</div>
		</Modal>
	);
}
