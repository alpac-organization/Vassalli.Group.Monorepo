import { useCallback, useMemo, useState } from "react";
import {
	Breadcrumb,
	Button,
	DataTable,
	Dropdown,
	Pagination,
	useTheme,
} from "@alpac/design-system";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { usePurchaseOrders } from "@app/modules/purchasing/ui/hooks/purchase/usePurchaseOrders";
import { usePurchaseOrderPdf } from "@app/modules/purchasing/ui/pages/purchase-order/hooks/usePurchaseOrderPdf";
import { Loader } from "@app/shared/components/loaders/loader";
import { m } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { GetPurchaseOrdersPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/get-purchase-orders-payload";
import {
	canProcessPurchaseOrder,
	canProcessPurchaseOrderInventoryEntry,
	getPurchaseOrderTableColumns,
} from "@app/modules/purchasing/ui/pages/purchase-order/utils/purchase-order-table-columns";
import type { ConfirmPurchaseOrderItemPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/confirm-purchase-order-payload";
import type { GetPurchaseOrdersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-orders-response";
import { PurchaseOrderDetailsModal } from "@app/modules/purchasing/ui/pages/purchase-order/components/purchase-order-details-modal/purchase-order-details-modal";
import { ProcessPurchaseOrderModal } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-purchase-order-modal/process-purchase-order-modal";
import { ProcessInventoryEntryModal } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/process-inventory-entry-modal";

const dropdownClassName = "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";
const labelClassName = "text-black! dark:text-white!";
const DEFAULT_PAGE_NUMBER = 1;
const DEFAULT_PAGE_SIZE = 10;

export const PurchaseOrder = () => {
	const navigate = useNavigate();
	const { baseUrl } = useBaseUrl();
	const { theme } = useTheme();
	const { urlImage, neutralUrlImage } = useCompanyStore();
	const { companyId, moduleCode } = useUserStore();
	const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();
	const { isGenerating, generatePurchaseOrderPdf } = usePurchaseOrderPdf();

	const [selectedAreaId, setSelectedAreaId] = useState("");
	const [selectedBranchId, setSelectedBranchId] = useState("");
	const [appliedAreaId, setAppliedAreaId] = useState("");
	const [appliedBranchId, setAppliedBranchId] = useState("");
	const [pageNumber, setPageNumber] = useState(DEFAULT_PAGE_NUMBER);
	const [pageSize, setPageSize] = useState<number | undefined>(undefined);

	const [isPurchaseOrderDetailsOpen, setIsPurchaseOrderDetailsOpen] = useState(false);
	const [selectedPurchaseOrder, setSelectedPurchaseOrder] = useState<GetPurchaseOrdersResponse | null>(null);

	const [isProcessOrderModalOpen, setIsProcessOrderModalOpen] = useState(false);
	const [orderToProcess, setOrderToProcess] =
		useState<GetPurchaseOrdersResponse | null>(null);

	const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
	const [entryOrder, setEntryOrder] = useState<GetPurchaseOrdersResponse | null>(null);

	const purchaseOrdersPayload = useMemo<GetPurchaseOrdersPayload>(
		() => ({
			company_id: companyId,
			module_code: moduleCode,
			page_number: pageNumber,
			...(pageSize != null && pageSize !== DEFAULT_PAGE_SIZE
				? { page_size: pageSize }
				: {}),
			...(appliedAreaId ? { area_id: appliedAreaId } : {}),
			...(appliedBranchId ? { branch_id: appliedBranchId } : {}),
		}),
		[
			companyId,
			moduleCode,
			pageNumber,
			pageSize,
			appliedAreaId,
			appliedBranchId,
		],
	);

	const { GetAreasByCompany } = useAreas({
		company_id: companyId,
		module_code: moduleCode,
	});
	
	const { GetBranchesQuery } = useCompanies({ company_id: companyId });
	const { GetPurchaseOrders, ConfirmPurchaseOrder, ProcessPurchaseOrderEntry } =
		usePurchaseOrders({
			getPurchaseOrdersPayload: purchaseOrdersPayload,
		});

	const purchaseOrders = GetPurchaseOrders.data?.data ?? [];
	const totalRecords = GetPurchaseOrders.data?.total ?? 0;
	const currentPage = GetPurchaseOrders.data?.page_number ?? pageNumber;
	const resolvedPageSize = GetPurchaseOrders.data?.page_size ?? DEFAULT_PAGE_SIZE;
	const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

	const areaOptions = useMemo(
		() =>
			(GetAreasByCompany.data ?? []).map((area) => ({
				label: area.work_area_name,
				value: area.work_area_id,
			})),
		[GetAreasByCompany.data],
	);

	const branchOptions = useMemo(
		() =>
			(GetBranchesQuery.data ?? []).map((branch) => ({
				label: branch.branch_name,
				value: branch.branch_id,
			})),
		[GetBranchesQuery.data],
	);

	const handleApplyFilters = () => {
		setAppliedAreaId(selectedAreaId);
		setAppliedBranchId(selectedBranchId);
		setPageNumber(DEFAULT_PAGE_NUMBER);
	};

	const handleClearFilters = () => {
		setSelectedAreaId("");
		setSelectedBranchId("");
		setAppliedAreaId("");
		setAppliedBranchId("");
		setPageNumber(DEFAULT_PAGE_NUMBER);
		setPageSize(undefined);
	};

	const handlePageChange = useCallback((page: number) => {
		setPageNumber(page);
	}, []);

	const onViewDetail = useCallback((data: GetPurchaseOrdersResponse) => {
		setSelectedPurchaseOrder(data);
		setIsPurchaseOrderDetailsOpen(true);
	}, []);

	const onGeneratePurchaseOrderPdf = useCallback(
		async (row: GetPurchaseOrdersResponse) => {
			try {
				await generatePurchaseOrderPdf({
					purchaseOrderId: row.purchase_order_id,
				});
			} catch (error) {
				handleRequestError(error, "No se pudo generar la orden de compra.");
			}
		},
		[generatePurchaseOrderPdf, handleRequestError],
	);

	const onProcessPurchaseOrder = useCallback(
		(row: GetPurchaseOrdersResponse) => {
			if (!canProcessPurchaseOrder(row)) return;
			setOrderToProcess(row);
			setIsProcessOrderModalOpen(true);
		},
		[],
	);

	const handleCloseProcessOrderModal = useCallback(() => {
		setIsProcessOrderModalOpen(false);
		setOrderToProcess(null);
	}, []);

	const handleConfirmProcessOrder = useCallback(
		async (items: ConfirmPurchaseOrderItemPayload[]) => {
			if (!orderToProcess || !canProcessPurchaseOrder(orderToProcess)) return;

			try {
				const result = await ConfirmPurchaseOrder.mutateAsync({
					company_id: companyId,
					module_code: moduleCode,
					purchase_order_id: orderToProcess.purchase_order_id,
					items,
				});

				const message =
					result.is_partial && result.sub_purchase_request_code
						? `Orden de compra ${result.purchase_order_code ?? ""} procesada parcialmente. Se generó la sub-requisición ${result.sub_purchase_request_code} por el saldo pendiente.`.trim()
						: `Orden de compra ${result.purchase_order_code ?? ""} procesada correctamente.`.trim();

				handleRequestSuccess(message);
				handleCloseProcessOrderModal();
			} catch (error) {
				handleRequestError(
					error,
					"No se pudo procesar la orden de compra.",
				);
			}
		},
		[
			ConfirmPurchaseOrder,
			companyId,
			handleCloseProcessOrderModal,
			handleRequestError,
			handleRequestSuccess,
			moduleCode,
			orderToProcess,
		],
	);

	const onProcessInventoryEntry = useCallback(
		(row: GetPurchaseOrdersResponse) => {
			if (!canProcessPurchaseOrderInventoryEntry(row)) return;
			setEntryOrder(row);
			setIsEntryModalOpen(true);
		},
		[],
	);

	const handleCloseEntryModal = useCallback(() => {
		setIsEntryModalOpen(false);
		setEntryOrder(null);
	}, []);

	const handleConfirmProcessEntry = useCallback(async () => {
		if (!canProcessPurchaseOrderInventoryEntry(entryOrder)) return;
		if (!entryOrder) return;

		try {
			const inventoryEntry = await ProcessPurchaseOrderEntry.mutateAsync({
				company_id: companyId,
				module_code: moduleCode,
				purchase_order_id: entryOrder.purchase_order_id,
			});

			handleRequestSuccess(
				`Entrada de inventario ${inventoryEntry.code ?? ""} creada correctamente.`.trim(),
			);

			handleCloseEntryModal();
		} catch (error) {
			handleRequestError(
				error,
				"No se pudo procesar la entrada de inventario.",
			);
		}
	}, [
		ProcessPurchaseOrderEntry,
		companyId,
		entryOrder,
		handleCloseEntryModal,
		handleRequestError,
		handleRequestSuccess,
		moduleCode,
	]);

	const columnsConfig = useMemo(
		() =>
			getPurchaseOrderTableColumns({
				onViewDetail,
				onProcessPurchaseOrder,
				onGeneratePurchaseOrderPdf,
				onProcessInventoryEntry,
			}),
		[
			onViewDetail,
			onProcessPurchaseOrder,
			onGeneratePurchaseOrderPdf,
			onProcessInventoryEntry,
		],
	);

	const showLoader = GetPurchaseOrders.isLoading || isGenerating;
	const loaderTitle = isGenerating
		? "Generando orden de compra..."
		: "Cargando órdenes de compra...";

	return (
		<m.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -20 }}
			transition={{ duration: 0.5 }}
			className="flex flex-col gap-4"
		>
			{showLoader ? <Loader title={loaderTitle} /> : null}

			<div className="flex justify-start">
				<Breadcrumb
					items={[
						{
							label: "Dashboard",
							url: `${baseUrl}/`,
							onClick: (url) => navigate(url),
						},
						{
							label: "Órdenes de Compra",
							url: `${baseUrl}/purchasing/purchase-orders`,
							onClick: (url) => navigate(url),
						},
					]}
				/>
			</div>

			<div className="flex flex-col">
				<div className="flex justify-between items-center">
					<div className="flex flex-col justify-center">
						<h3 className="p-0! m-0!">Órdenes de Compra</h3>
						<small className="text-gray-500 dark:text-gray-300">
							Gestión de Órdenes de Compra
						</small>
					</div>
					<img
						className="h-12 sm:h-16 md:h-20 w-auto object-contain"
						src={activeLogo}
						alt="logo alpac"
					/>
				</div>
			</div>

			<div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
				<div className="flex flex-col justify-center">
					<h3 className="p-0! m-0!">Filtros</h3>
					<small className="text-gray-500 dark:text-gray-300">
						Filtre la lista de órdenes de compra
					</small>
				</div>
			</div>

			<form
				onSubmit={(event) => {
					event.preventDefault();
					handleApplyFilters();
				}}
				className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-end"
			>
				<Dropdown
					appearance="dark"
					label="Área"
					placeholder="Seleccione un área"
					options={areaOptions}
					value={selectedAreaId}
					onChange={(value) => setSelectedAreaId(String(value))}
					labelClassName={labelClassName}
					valueClassName={labelClassName}
					className={dropdownClassName}
				/>

				<Dropdown
					appearance="dark"
					label="Sucursal"
					placeholder="Seleccione una sucursal"
					options={branchOptions}
					value={selectedBranchId}
					onChange={(value) => setSelectedBranchId(String(value))}
					labelClassName={labelClassName}
					valueClassName={labelClassName}
					className={dropdownClassName}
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
					title="Lista de órdenes de compra"
					data={purchaseOrders}
					columns={columnsConfig}
					pagination={
						<Pagination
							currentPage={currentPage}
							pageSize={resolvedPageSize}
							totalRecords={totalRecords}
							onPageChange={handlePageChange}
						/>
					}
				/>
			</div>

			<PurchaseOrderDetailsModal
				isOpen={isPurchaseOrderDetailsOpen}
				onClose={() => setIsPurchaseOrderDetailsOpen(false)}
				purchaseOrder={selectedPurchaseOrder}
			/>

			<ProcessPurchaseOrderModal
				isOpen={isProcessOrderModalOpen}
				order={orderToProcess}
				isLoading={ConfirmPurchaseOrder.isPending}
				onClose={handleCloseProcessOrderModal}
				onConfirm={(items) => void handleConfirmProcessOrder(items)}
			/>

			<ProcessInventoryEntryModal
				isOpen={isEntryModalOpen}
				order={entryOrder}
				isLoading={ProcessPurchaseOrderEntry.isPending}
				onClose={handleCloseEntryModal}
				onConfirm={() => void handleConfirmProcessEntry()}
			/>

			{AlertComponent}
			
		</m.div>
	);
};
