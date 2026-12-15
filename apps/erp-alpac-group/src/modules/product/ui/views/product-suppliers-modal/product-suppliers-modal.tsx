import { useCallback, useEffect, useMemo, useState } from "react";
import {
	Button,
	ContextMenu,
	DataTable,
	Dropdown,
	InputText,
	Modal,
	Pagination,
	ScrollArea,
	SectionHeader,
	type TableColumn,
} from "@alpac/design-system";
import { PlusIcon } from "lucide-react";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { Loader } from "@app/shared/components/loaders/loader";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { readPagedRows } from "@app/shared/utils/paged-response.utils";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { ProductLinkedSupplier } from "@app/modules/product/domain/ApiContract/shared/product-supplier";
import {
	SupplierExclusiveStatusOptions,
	type SupplierExclusiveStatus,
} from "@app/core/enums/supplier-exclusive-status.enum";
import { resolveSupplierTypeLabel } from "@app/core/enums/supplier-type.enum";
import { ProductPriceEditModal } from "@app/modules/product/ui/views/product-price-edit-modal/product-price-edit-modal";
import { ProductPriceHistoryModal } from "@app/modules/product/ui/views/product-price-history-modal/product-price-history-modal";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { SelectSupplierModal } from "@app/shared/components/modals/select-supplier-modal";
import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";
import type { ProductSuppliersModalProps } from "@app/modules/product/ui/views/product-suppliers-modal/product-suppliers-modal.types";

const PAGE_SIZE = 10;

const inputClassName =
	"w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const dropdownClassName = `${inputClassName} focus:border-blue-600! focus:ring-2! focus:ring-green-50/50!`;
const labelClassName = "text-black! dark:text-white!";
const contextMenuButton =
	"rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";
const deleteButtonClass =
	"rounded-md! h-11 px-6! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 hover:border-red-400 dark:hover:border-red-500/60 hover:text-red-700 dark:hover:text-red-300 shadow-sm transition-all duration-200";
const cancelButtonClass =
	"rounded-md! h-11 px-6! hover:bg-slate-200 bg-slate-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600";

type SupplierFilters = {
	identification_number: string;
	commercial_name: string;
	exclusive_status: SupplierExclusiveStatus | null;
	page_number: number;
};

const emptyFilters: SupplierFilters = {
	identification_number: "",
	commercial_name: "",
	exclusive_status: null,
	page_number: 1,
};

export const ProductSuppliersModal = ({
	isOpen,
	onClose,
	selectedProduct,
	canAssociate = false,
	onRequestSuccess,
	onRequestError,
}: ProductSuppliersModalProps) => {
	const { companyId, moduleCode } = useUserStore();
	const { getMappedError } = useMappedError();
	const [draftFilters, setDraftFilters] =
		useState<SupplierFilters>(emptyFilters);
	const [appliedFilters, setAppliedFilters] =
		useState<SupplierFilters>(emptyFilters);
	const [selectedSupplier, setSelectedSupplier] =
		useState<ProductLinkedSupplier | null>(null);
	const [pendingUnlink, setPendingUnlink] =
		useState<ProductLinkedSupplier | null>(null);
	const [isPriceEditOpen, setIsPriceEditOpen] = useState(false);
	const [isPriceHistoryOpen, setIsPriceHistoryOpen] = useState(false);
	const [isSelectSupplierOpen, setIsSelectSupplierOpen] = useState(false);

	useEffect(() => {
		if (
			!isOpen ||
			!canAssociate ||
			isSelectSupplierOpen ||
			isPriceEditOpen ||
			isPriceHistoryOpen ||
			Boolean(pendingUnlink)
		) {
			return;
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
				return;
			}
			if (event.key.toLowerCase() !== "a") return;

			const target = event.target as HTMLElement | null;
			const tagName = target?.tagName?.toLowerCase();
			if (
				tagName === "input" ||
				tagName === "textarea" ||
				tagName === "select" ||
				target?.isContentEditable
			) {
				return;
			}

			event.preventDefault();
			setIsSelectSupplierOpen(true);
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		isOpen,
		canAssociate,
		isSelectSupplierOpen,
		isPriceEditOpen,
		isPriceHistoryOpen,
		pendingUnlink,
	]);

	const identificationFilter =
		appliedFilters.identification_number.trim() || undefined;
	const commercialNameFilter =
		appliedFilters.commercial_name.trim() || undefined;
	const exclusiveStatusFilter = appliedFilters.exclusive_status || undefined;

	const { GetProductDetails, UpdateProduct, DeleteProductSupplierLink } = useProduct({
		getProductDetailsPayload:
			isOpen && selectedProduct?.product_id
				? {
						company_id: companyId,
						module_code: moduleCode,
						product_id: selectedProduct.product_id,
						page_number: appliedFilters.page_number,
						page_size: PAGE_SIZE,
						identification_number: identificationFilter,
						commercial_name: commercialNameFilter,
						exclusive_status: exclusiveStatusFilter,
					}
				: undefined,
	});

	// Consulta sin filtros para conocer todos los proveedores ya vinculados
	// (se usa para excluirlos al asociar nuevos y así no sobrescribir precios).
	const { GetProductDetails: GetAllProductDetails } = useProduct({
		getProductDetailsPayload:
			isOpen && canAssociate && selectedProduct?.product_id
				? {
						company_id: companyId,
						module_code: moduleCode,
						product_id: selectedProduct.product_id,
						page_number: 1,
						page_size: 1000,
					}
				: undefined,
	});

	const { data: productDetails, isPending, isFetching } = GetProductDetails;

	const { rows: suppliers, total: totalRecords } = readPagedRows(
		productDetails?.suppliers,
	);

	const linkedSuppliers = useMemo(() => {
		const allRows = readPagedRows(GetAllProductDetails.data?.suppliers).rows;
		return allRows.length > 0 ? allRows : suppliers;
	}, [GetAllProductDetails.data?.suppliers, suppliers]);

	const linkedSupplierIds = useMemo(
		() => linkedSuppliers.map((supplier) => supplier.supplier_id).filter(Boolean),
		[linkedSuppliers],
	);

	const productName =
		productDetails?.product_name ??
		selectedProduct?.product_name ??
		"producto";
	const productId =
		productDetails?.product_id ?? selectedProduct?.product_id ?? "";

	const supplierColumns: TableColumn<ProductLinkedSupplier>[] = useMemo(
		() => [
			{
				key: "supplier_legal_name",
				label: "Razón social / Nombre comercial",
				render: (row) => {
					const legalName = row.supplier_legal_name?.trim() || "—";
					const commercialName = row.commercial_name?.trim();

					return (
						<div className="flex flex-col">
							<span className="font-medium text-slate-900 dark:text-white">
								{legalName}
							</span>
							{commercialName && (
								<span className="text-xs text-slate-500 dark:text-slate-400">
									{commercialName}
								</span>
							)}
						</div>
					);
				},
			},
			{
				key: "supplier_type",
				label: "Tipo",
				render: (row) => resolveSupplierTypeLabel(row.supplier_type),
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
				key: "actions",
				label: "Acciones",
				render: (row) => (
					<ContextMenu
						triggerClassName={contextMenuButton}
						items={[
							{
								label: "Editar precios",
								onClick: () => {
									setSelectedSupplier(row);
									setIsPriceEditOpen(true);
								},
							},
							{
								label: "Ver historial",
								onClick: () => {
									setSelectedSupplier(row);
									setIsPriceHistoryOpen(true);
								},
							},
							{
								label: "Quitar vínculo",
								onClick: () => setPendingUnlink(row),
							},
						]}
					/>
				),
			},
		],
		[],
	);

	const handleApplyFilters = () => {
		setAppliedFilters({
			...draftFilters,
			identification_number: draftFilters.identification_number.trim(),
			commercial_name: draftFilters.commercial_name.trim(),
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
		setSelectedSupplier(null);
		setPendingUnlink(null);
		setIsPriceEditOpen(false);
		setIsPriceHistoryOpen(false);
		setIsSelectSupplierOpen(false);
		onClose();
	};

	const pendingUnlinkLabel = pendingUnlink
		? pendingUnlink.commercial_name?.trim() ||
			pendingUnlink.supplier_legal_name ||
			pendingUnlink.identification_number ||
			pendingUnlink.supplier_id
		: "";

	const isUnlinking = DeleteProductSupplierLink.isPending;

	const handleCloseUnlinkConfirm = () => {
		if (isUnlinking) return;
		setPendingUnlink(null);
	};

	const handleConfirmUnlink = () => {
		if (!pendingUnlink || !productId) return;

		DeleteProductSupplierLink.mutate(
			{
				company_id: companyId,
				module_code: moduleCode,
				product_id: productId,
				supplier_id: pendingUnlink.supplier_id,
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

	const handleAssociateSuppliers = (selected: GetSuppliersResponse[]) => {
		if (!productId) return;

		const alreadyLinked = new Set(linkedSupplierIds);
		const newSuppliers = selected.filter(
			(supplier) => !alreadyLinked.has(supplier.supplier_id),
		);

		if (newSuppliers.length === 0) {
			setIsSelectSupplierOpen(false);
			return;
		}

		UpdateProduct.mutate(
			{
				company_id: companyId,
				module_code: moduleCode,
				product_id: productId,
				suppliers: newSuppliers.map((supplier) => ({
					supplier_id: supplier.supplier_id,
					unit_price: 0,
					tier_prices: [],
				})),
			},
			{
				onSuccess: () => {
					setIsSelectSupplierOpen(false);
					onRequestSuccess?.(
						newSuppliers.length === 1
							? "Proveedor asociado correctamente."
							: "Proveedores asociados correctamente.",
					);
				},
				onError: (error) => {
					const mapped = getMappedError(error as ApiErrorResponse);
					onRequestError?.(
						mapped.description || "No se pudo asociar el proveedor.",
					);
				},
			},
		);
	};

	const isLoading = isOpen && (isPending || isFetching);

	return (
		<>
			{isLoading && <Loader title="Cargando proveedores del producto..." />}

			<Modal
				isOpen={isOpen}
				onClose={handleClose}
				variant="default"
				size="6xl"
				panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
				contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
			>
				<ScrollArea contentClassName="max-h-[calc(100dvh-5rem)] pb-4">
					<div className="flex flex-col gap-5">
						<div className="flex flex-col gap-3 border-b border-slate-200 pb-4 pr-10 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-700">
							<SectionHeader
								title="Proveedores del producto"
								subtitle={`Catálogo vinculado a ${productName}`}
							/>

							{canAssociate && (
								<Button
									type="button"
									size="giant"
									label="Agregar proveedor (Ctrl+A)"
									icon={<PlusIcon size={16} />}
									className="w-full! shrink-0 text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:w-auto!"
									onClick={() => setIsSelectSupplierOpen(true)}
								/>
							)}
						</div>

						<form
							className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
							onSubmit={(event) => {
								event.preventDefault();
								handleApplyFilters();
							}}
						>
							<InputText
								label="Número de identificación"
								placeholder="Ej. J0310000000000"
								className={inputClassName}
								labelClassName={labelClassName}
								value={draftFilters.identification_number}
								onChange={(event) =>
									setDraftFilters((prev) => ({
										...prev,
										identification_number: event.target.value,
									}))
								}
							/>

							<InputText
								label="Nombre o razón social"
								placeholder="Ej. DIMAC o Proveedor ABC"
								className={inputClassName}
								labelClassName={labelClassName}
								value={draftFilters.commercial_name}
								onChange={(event) =>
									setDraftFilters((prev) => ({
										...prev,
										commercial_name: event.target.value,
									}))
								}
							/>

							<Dropdown
								label="Estado de exclusividad"
								placeholder="Seleccione..."
								appearance="dark"
								options={SupplierExclusiveStatusOptions}
								value={draftFilters.exclusive_status}
								onChange={(value) =>
									setDraftFilters((prev) => ({
										...prev,
										exclusive_status:
											value === null || value === undefined || value === ""
												? null
												: (String(value) as SupplierExclusiveStatus),
									}))
								}
								className={dropdownClassName}
								labelClassName={labelClassName}
								valueClassName={labelClassName}
							/>

							<FilterActions
								onClear={handleClearFilters}
								onApply={handleApplyFilters}
								shortcutsDisabled={
									!isOpen ||
									isPriceEditOpen ||
									isPriceHistoryOpen ||
									isSelectSupplierOpen ||
									Boolean(pendingUnlink)
								}
							/>
						</form>

						<DataTable
							title="Proveedores vinculados"
							data={suppliers}
							columns={supplierColumns}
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
				</ScrollArea>
			</Modal>

			<ProductPriceEditModal
				isOpen={isPriceEditOpen}
				onClose={() => {
					setIsPriceEditOpen(false);
					setSelectedSupplier(null);
				}}
				productId={productId}
				supplierId={selectedSupplier?.supplier_id ?? ""}
				counterpartLabel={
					selectedSupplier
						? `Proveedor: ${
								selectedSupplier.commercial_name?.trim() ||
								selectedSupplier.supplier_legal_name ||
								selectedSupplier.supplier_id
							}`
						: undefined
				}
				initial={
					selectedSupplier
						? {
								unit_price: selectedSupplier.unit_price,
								currency: selectedSupplier.currency,
								unit_measure_id: selectedSupplier.unit_measure_id,
								tier_prices: selectedSupplier.tier_prices,
							}
						: null
				}
				updateVia="product"
				onRequestSuccess={onRequestSuccess}
				onRequestError={onRequestError}
			/>

			<ProductPriceHistoryModal
				isOpen={isPriceHistoryOpen}
				onClose={() => {
					setIsPriceHistoryOpen(false);
					setSelectedSupplier(null);
				}}
				productId={productId}
				supplierId={selectedSupplier?.supplier_id ?? ""}
				supplierLabel={
					selectedSupplier?.commercial_name?.trim() ||
					selectedSupplier?.supplier_legal_name ||
					selectedSupplier?.supplier_id ||
					"—"
				}
				currency={selectedSupplier?.currency ?? "USD"}
			/>

			<SelectSupplierModal
				isOpen={isSelectSupplierOpen}
				onClose={() => setIsSelectSupplierOpen(false)}
				onSelect={handleAssociateSuppliers}
				selectionType="multiple"
				excludeSupplierIds={linkedSupplierIds}
				title="Asociar proveedores"
				description={`Seleccione los proveedores que desea asociar a ${productName}.`}
				confirmLabel="Asociar proveedores"
			/>

			<ConfirmModal
				type="DELETE"
				variant="warning"
				title={`¿Está seguro que desea quitar el vínculo con el proveedor${pendingUnlinkLabel ? ` (${pendingUnlinkLabel})` : ""}?`}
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
