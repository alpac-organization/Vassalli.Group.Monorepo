import { m } from "framer-motion";
import { useCallback, useState } from "react";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { Loader } from "@app/shared/components/loaders/loader";
import { useOperationalOrders } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useOperationalOrders";
import { OperationsHeader } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operations-header/operations-header";
import { OperationsFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operations-filters/operations-filters";
import { OperationsTable } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operations-table/operations-table";
import { OperationalOrderDetailModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/operational-order-detail-modal";
import { UpdateReceptionInformationModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/update-reception-info-modal/update-reception-info-modal";
import type {
	OngoingOperationsFilters,
	SelectedOperationTarget,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/types/ongoing-operations.types";
import type { OperationalOrderListItem } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-orders-response";
import { OperationalOrderStatusEnum } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";

const PAGE_SIZE = 10;
const EMPTY_FILTERS: OngoingOperationsFilters = {
	code: "",
	customer_cif: "",
	document_number: "",
	reception_code: "",
	document_type: "",
	status: "",
	is_alerted: false,
};

export function OngoingOperationsPage() {
	const { companyId, moduleCode } = useUserStore();

	const [pageNumber, setPageNumber] = useState(1);
	const [appliedFilters, setAppliedFilters] =
		useState<OngoingOperationsFilters>(EMPTY_FILTERS);

	// Estados de modales
	const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
	const [updateTarget, setUpdateTarget] =
		useState<SelectedOperationTarget | null>(null);

	const { GetOperationalOrders } = useOperationalOrders({
		payloadOperationalOrders: {
			company_id: companyId,
			module_code: moduleCode,
			page_size: PAGE_SIZE,
			page_number: pageNumber,
			code: appliedFilters.code || undefined,
			customer_cif: appliedFilters.customer_cif || undefined,
			document_number: appliedFilters.document_number || undefined,
			reception_code: appliedFilters.reception_code || undefined,
			document_type: appliedFilters.document_type || undefined,
			is_alerted: appliedFilters.is_alerted ? true : undefined,
			status: appliedFilters.status
				? OperationalOrderStatusEnum[
						appliedFilters.status as keyof typeof OperationalOrderStatusEnum
					]?.value ?? appliedFilters.status
				: undefined,
		}
	});

	const { data: ordersData, isLoading, isFetching, refetch } =
		GetOperationalOrders;

	const handleApplyFilters = useCallback((filters: OngoingOperationsFilters) => {
		setAppliedFilters(filters);
		setPageNumber(1);
	}, []);

	const handleClearFilters = useCallback(() => {
		setAppliedFilters(EMPTY_FILTERS);
		setPageNumber(1);
	}, []);

	const handleViewDetail = useCallback((order: OperationalOrderListItem) => {
		setDetailOrderId(order.operation_order_id);
	}, []);

	const handleUpdateInfo = useCallback((order: OperationalOrderListItem) => {
		setUpdateTarget({
			operation_order_id: order.operation_order_id,
			po_code: order.po_code,
		});
	}, []);

	return (
		<m.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -20 }}
			transition={{ duration: 0.5 }}
			className="flex flex-col gap-4 sm:gap-6 min-w-0 w-full"
		>
			{isLoading && <Loader title="Cargando órdenes operacionales..." />}

			<OperationsHeader pendingDocuments={ordersData?.stats?.pending_documents ?? 0} />

			<OperationsFilters
				onApply={handleApplyFilters}
				onClear={handleClearFilters}
			/>

			<OperationsTable
				data={ordersData?.data ?? []}
				currentPage={ordersData?.page_number ?? pageNumber}
				totalRecords={ordersData?.total ?? 0}
				pageSize={ordersData?.page_size ?? PAGE_SIZE}
				isFetching={isFetching}
				onPageChange={setPageNumber}
				onViewDetail={handleViewDetail}
				onUpdateInfo={handleUpdateInfo}
			/>

			{/* Modal de Detalle de Orden Operacional */}
			<OperationalOrderDetailModal
				isOpen={Boolean(detailOrderId)}
				onClose={() => setDetailOrderId(null)}
				orderId={detailOrderId}
				onSuccess={() => {
					refetch();
				}}
				onNavigateToOrder={(id) => {
					setDetailOrderId(null);
					setTimeout(() => setDetailOrderId(id), 120);
				}}
			/>

			{/* Modal de Registro / Actualización de Información de Recepción */}
			<UpdateReceptionInformationModal
				isOpen={Boolean(updateTarget)}
				onClose={() => setUpdateTarget(null)}
				orderId={updateTarget?.operation_order_id ?? null}
				poCode={updateTarget?.po_code}
				onSuccess={() => {
					refetch();
				}}
			/>
		</m.div>
	);
}
