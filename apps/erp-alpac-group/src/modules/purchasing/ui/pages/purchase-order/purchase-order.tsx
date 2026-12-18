import { useCallback, useMemo, useState } from "react";
import {
	Breadcrumb,
	DataTable,
	Dropdown,
	InputText,
	Pagination,
	SectionHeader,
	useTheme,
} from "@alpac/design-system";
import { RoleEnum } from "@app/core/enums/role.enum";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import { PriorityLevelOptions } from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import { PurchaseOrderStatusOptions } from "@app/modules/purchasing/domain/enums/purchase-order-status.enum";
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
	canViewPurchaseOrderDetail,
	getPurchaseOrderTableColumns,
} from "@app/modules/purchasing/ui/pages/purchase-order/utils/purchase-order-table-columns";
import type { ConfirmPurchaseOrderItemPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/confirm-purchase-order-payload";
import type { GetPurchaseOrdersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-orders-response";
import { PurchaseOrderDetailsModal } from "@app/modules/purchasing/ui/pages/purchase-order/components/purchase-order-details-modal/purchase-order-details-modal";
import { ProcessPurchaseOrderModal } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-purchase-order-modal/process-purchase-order-modal";

const dropdownClassName = "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";
const inputClassName = "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-black! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";
const labelClassName = "text-black! dark:text-white!";

const DEFAULT_PAGE_NUMBER = 1;
const DEFAULT_PAGE_SIZE = 10;

export const PurchaseOrder = () => {
	const navigate = useNavigate();
	const { baseUrl } = useBaseUrl();
	const { theme } = useTheme();
	const { companyId, moduleCode, role } = useUserStore();
	const { urlImage, neutralUrlImage } = useCompanyStore();
	const { isGenerating, generatePurchaseOrderPdf } = usePurchaseOrderPdf();
	const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();

	const isAdministrator = role === RoleEnum.ADMINISTRATOR;
	const canFilterByArea = isAdministrator;

	const [selectedPurchaseRequestCode, setSelectedPurchaseRequestCode] = useState("");
	const [selectedStatus, setSelectedStatus] = useState("");
	const [selectedPriorityLevel, setSelectedPriorityLevel] = useState("");
	const [selectedAreaId, setSelectedAreaId] = useState("");
	const [selectedBranchId, setSelectedBranchId] = useState("");

	const [appliedPurchaseRequestCode, setAppliedPurchaseRequestCode] = useState("");
	const [appliedStatus, setAppliedStatus] = useState("");
	const [appliedPriorityLevel, setAppliedPriorityLevel] = useState("");
	const [appliedAreaId, setAppliedAreaId] = useState("");
	const [appliedBranchId, setAppliedBranchId] = useState("");
	const [pageNumber, setPageNumber] = useState(DEFAULT_PAGE_NUMBER);
	const [pageSize, setPageSize] = useState<number | undefined>(undefined);

	const [isPurchaseOrderDetailsOpen, setIsPurchaseOrderDetailsOpen] = useState(false);
	const [selectedPurchaseOrder, setSelectedPurchaseOrder] = useState<GetPurchaseOrdersResponse | null>(null);

	const [isProcessOrderModalOpen, setIsProcessOrderModalOpen] = useState(false);
	const [orderToProcess, setOrderToProcess] =
		useState<GetPurchaseOrdersResponse | null>(null);

	const purchaseOrdersPayload = useMemo<GetPurchaseOrdersPayload>(
		() => ({
			company_id: companyId,
			module_code: moduleCode,
			page_number: pageNumber,
			...(pageSize != null && pageSize !== DEFAULT_PAGE_SIZE
				? { page_size: pageSize }
				: {}),
			...(appliedPurchaseRequestCode.trim()
				? { purchase_request_code: appliedPurchaseRequestCode.trim() }
				: {}),
			...(appliedStatus ? { status: appliedStatus } : {}),
			...(appliedPriorityLevel ? { priority_level: appliedPriorityLevel } : {}),
			...(canFilterByArea && appliedAreaId ? { area_id: appliedAreaId } : {}),
			...(isAdministrator && appliedBranchId ? { branch_id: appliedBranchId } : {}),
		}),
		[
			companyId,
			moduleCode,
			pageNumber,
			pageSize,
			appliedPurchaseRequestCode,
			appliedStatus,
			appliedPriorityLevel,
			canFilterByArea,
			appliedAreaId,
			isAdministrator,
			appliedBranchId,
		],
	);

	const { GetAreasByCompany } = useAreas({
		company_id: isAdministrator ? companyId : "",
		module_code: moduleCode,
	});

	const { GetBranchesQuery } = useCompanies({
		company_id: isAdministrator ? companyId : "",
	});
	const { GetPurchaseOrders, ConfirmPurchaseOrder } =
		usePurchaseOrders({
			getPurchaseOrdersPayload: purchaseOrdersPayload,
		});

	const purchaseOrders = GetPurchaseOrders.data?.data ?? [];
	const totalRecords = GetPurchaseOrders.data?.total ?? 0;
	const currentPage = GetPurchaseOrders.data?.page_number ?? pageNumber;
	const resolvedPageSize = GetPurchaseOrders.data?.page_size ?? DEFAULT_PAGE_SIZE;
	const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

	
	//#region Opciones de filtros memorizadas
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

	const priorityOptions = useMemo(
		() =>
			PriorityLevelOptions.map((priority) => ({
				label: priority.label,
				value: priority.textValue,
			})),
		[],
	);

	const statusOptions = useMemo(
		() =>
			PurchaseOrderStatusOptions.map((status) => ({
				label: status.label,
				value: status.textValue,
			})),
		[],
	);
	//#endregion

	const handleApplyFilters = useCallback(() => {
		setAppliedPurchaseRequestCode(selectedPurchaseRequestCode);
		setAppliedStatus(selectedStatus);
		setAppliedPriorityLevel(selectedPriorityLevel);
		setAppliedAreaId(selectedAreaId);
		setAppliedBranchId(selectedBranchId);
		setPageNumber(DEFAULT_PAGE_NUMBER);
	}, [
		selectedPurchaseRequestCode,
		selectedStatus,
		selectedPriorityLevel,
		selectedAreaId,
		selectedBranchId,
	]);

	const handleClearFilters = useCallback(() => {
		setSelectedPurchaseRequestCode("");
		setSelectedStatus("");
		setSelectedPriorityLevel("");
		setSelectedAreaId("");
		setSelectedBranchId("");
		setAppliedPurchaseRequestCode("");
		setAppliedStatus("");
		setAppliedPriorityLevel("");
		setAppliedAreaId("");
		setAppliedBranchId("");
		setPageNumber(DEFAULT_PAGE_NUMBER);
		setPageSize(undefined);
	}, []);

	const handleClearBranchFilter = useCallback(() => {
		setSelectedBranchId("");
		setAppliedBranchId("");
		setPageNumber(DEFAULT_PAGE_NUMBER);
	}, []);

	const selectedBranchLabel = useMemo(() => {
		if (!selectedBranchId) return null;
		return branchOptions.find((opt) => opt.value === selectedBranchId)?.label ?? null;
	}, [selectedBranchId, branchOptions]);

	const filterItems: FilterBarItem[] = [
		{
			id: "purchase_request_code",
			content: (
				<InputText
					label="Código de requisición"
					placeholder="Ej: ALP-CTO-REQ-07"
					value={selectedPurchaseRequestCode}
					onChange={(event) => setSelectedPurchaseRequestCode(event.target.value)}
					labelClassName={labelClassName}
					className={inputClassName}
				/>
			),
		},
		{
			id: "priority_level",
			content: (
				<Dropdown
					appearance="dark"
					label="Nivel de prioridad"
					placeholder="Seleccione una prioridad"
					options={priorityOptions}
					value={selectedPriorityLevel}
					onChange={(value) => setSelectedPriorityLevel(String(value))}
					labelClassName={labelClassName}
					valueClassName={labelClassName}
					className={dropdownClassName}
				/>
			),
		},
		{
			id: "status",
			content: (
				<Dropdown
					appearance="dark"
					label="Estado"
					placeholder="Seleccione un estado"
					options={statusOptions}
					value={selectedStatus}
					onChange={(value) => setSelectedStatus(String(value))}
					labelClassName={labelClassName}
					valueClassName={labelClassName}
					className={dropdownClassName}
				/>
			),
		},
		...(canFilterByArea
			? [
					{
						id: "area_id",
						content: (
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
						),
					},
				]
			: []),
		...(isAdministrator
			? [
					{
						id: "branch_id",
						activeLabel: selectedBranchLabel
							? `Sucursal: ${selectedBranchLabel}`
							: null,
						onClear: handleClearBranchFilter,
						content: (
							<Dropdown
								appearance="dark"
								label="Sucursal"
								placeholder="Todas las sucursales"
								options={branchOptions}
								value={selectedBranchId}
								onChange={(value) => setSelectedBranchId(String(value))}
								labelClassName={labelClassName}
								valueClassName={labelClassName}
								className={dropdownClassName}
							/>
						),
					},
				]
			: []),
	];

	const handlePageChange = useCallback((page: number) => {
		setPageNumber(page);
	}, []);

	const onViewDetail = useCallback((data: GetPurchaseOrdersResponse) => {
		if (!canViewPurchaseOrderDetail(data)) return;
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

				const orderCode = result.purchase_order_code ?? "";
				const entryNote =
					result.inventory_entry_generated && result.inventory_entry_code
						? ` Se generó la entrada de inventario ${result.inventory_entry_code}.`
						: "";
				const subReqNote =
					result.is_partial && result.sub_purchase_request_code
						? ` Se generó la sub-requisición ${result.sub_purchase_request_code} por el saldo pendiente.`
						: "";
				const message = result.is_partial
					? `Orden de compra ${orderCode} procesada parcialmente.${entryNote}${subReqNote}`.trim()
					: `Orden de compra ${orderCode} procesada correctamente.${entryNote}`.trim();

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

	const columnsConfig = useMemo(
		() =>
			getPurchaseOrderTableColumns({
				onViewDetail,
				onProcessPurchaseOrder,
				onGeneratePurchaseOrderPdf,
			}),
		[
			onViewDetail,
			onProcessPurchaseOrder,
			onGeneratePurchaseOrderPdf,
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
					<SectionHeader 
						title="Órdenes de Compra"
						subtitle="Lista de órdenes de compra registradas en el sistema"
					/>
					
					<img
						className="h-12 sm:h-16 md:h-20 w-auto object-contain"
						src={activeLogo}
						alt="logo alpac"
					/>
				</div>
			</div>

			<div className="pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
				<FilterBar
					headerTitle="Filtros de búsqueda"
					headerSubtitle="Filtre la lista de órdenes de compra"
					items={filterItems}
					onSubmit={(event) => {
						event?.preventDefault();
						handleApplyFilters();
					}}
					onClear={handleClearFilters}
					onClearAdvanced={handleClearBranchFilter}
					modalTitle="Más filtros de órdenes de compra"
					modalDescription="Filtra adicionalmente las órdenes de compra por sucursal."
					shortcutsDisabled={
						isPurchaseOrderDetailsOpen || isProcessOrderModalOpen
					}
				/>
			</div>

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

			{AlertComponent}
			
		</m.div>
	);
};
