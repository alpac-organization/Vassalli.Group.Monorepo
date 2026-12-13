import { useCallback, useEffect, useState } from "react";
import { QuotesTable } from "@app/modules/purchasing/ui/pages/quotes/components/quotes-table/quotes-table";
import { CreateQuoteModal } from "@app/modules/purchasing/ui/pages/quotes/components/create-quote-modal/create-quote-modal";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { PurchaseRequestStatusEnum } from "@app/modules/purchasing/domain/enums/purchase-request-status.enum";
import { Loader } from "@app/shared/components/loaders/loader";
import { usePurchaseRequestList } from "@app/modules/purchasing/ui/hooks/purchase/usePurchaseRequestList";
import { PurchaseRequestEnum } from "@app/modules/purchasing/domain/enums/purchase-request.enum";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { RoleEnum } from "@app/core/enums/role.enum";

import type { GetPurchaseRequestResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-request-response";
import type { GetPurchaseRequestPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/get-purchase-request-payload";
import type { SendPurchaseRequestToReviewPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/send-purchase-request-review-payload";
import type { QuotesModalType } from "@app/modules/purchasing/ui/pages/quotes/types/quotes-modal.types";
import type { OccasionalMaterialsQuoteTabProps } from "./occasional-materials-quote-tab.types";
import type { ConfirmActionType } from "@app/shared/components/confirm-modal/confirm-modal.types";
import type { QuoteFilterForm } from "@app/modules/purchasing/ui/pages/quotes/components/quote-filters/quote-filters.types";
import {
	defaultQuoteFilterForm,
	QuoteFilters,
} from "@app/modules/purchasing/ui/pages/quotes/components/quote-filters/quote-filters";
import { toYearMonthObject } from "@app/shared/utils/date.utils";

const DEFAULT_PAGE_NUMBER = 1;
const DEFAULT_PAGE_SIZE = 10;
const sendButtonClass = "rounded-md! h-11 px-6! border border-blue-200 dark:border-blue-500/70 bg-blue-50 dark:bg-blue-500/30 text-blue-600 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-500/20 hover:border-blue-400 dark:hover:border-blue-500/60 hover:text-blue-700 dark:hover:text-blue-300 shadow-sm transition-all duration-200";
const cancelButtonClass = "rounded-md! h-11 px-6! hover:bg-slate-200 bg-slate-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600";

export function OccasionalMaterialsQuoteTab({
	currentBranchId,
	onRequestError,
	onRequestSuccess,
}: OccasionalMaterialsQuoteTabProps) {
	const { companyId, moduleCode, role } = useUserStore();
	const { getMappedError } = useMappedError();
	const isAdministrator = role === RoleEnum.ADMINISTRATOR;

	const [activeModal, setActiveModal] = useState<QuotesModalType>(null);
	const [selectedPurchaseRequest, setSelectedPurchaseRequest] =
		useState<GetPurchaseRequestResponse | null>();

	const getDefaultFilters = (): GetPurchaseRequestPayload => ({
		company_id: companyId,
		module_code: moduleCode,
		...(isAdministrator ? {} : { branch_id: currentBranchId }),
		status: PurchaseRequestStatusEnum.Approved.textValue,
		page_number: DEFAULT_PAGE_NUMBER,
	});

	const [filters, setFilters] = useState<GetPurchaseRequestPayload>(getDefaultFilters);

	const { GetPurchaseRequests, SendPurchaseRequestToReview } =
		usePurchaseRequestList({
			getPurchaseRequestsPayload: {
				...filters,
				company_id: companyId,
				module_code: moduleCode,
				request_type: PurchaseRequestEnum.Eventual.textValue,
				branch_id: isAdministrator ? undefined : currentBranchId,
			},
		});

	const purchaseRequests = GetPurchaseRequests.data?.data ?? [];
	const totalRecords = GetPurchaseRequests.data?.total ?? 0;
	const currentPage = GetPurchaseRequests.data?.page_number ?? filters.page_number ?? DEFAULT_PAGE_NUMBER;
	const resolvedPageSize = GetPurchaseRequests.data?.page_size ?? DEFAULT_PAGE_SIZE;

	useEffect(() => {
		setFilters(getDefaultFilters());
	}, [currentBranchId, companyId, moduleCode, isAdministrator]);

	const handleApplyFilters = (data: QuoteFilterForm) => {

		const { month, year } = toYearMonthObject(data.date);

		setFilters((prev) => ({
			...prev,
			company_id: companyId,
			module_code: moduleCode,
			branch_id: isAdministrator ? data.branch_id || undefined : currentBranchId,
			area_id: isAdministrator ? data.area_id || undefined : undefined,
			code: data.code,
			month, year,
			status: data.status ?? PurchaseRequestStatusEnum.Approved.textValue,
			page_number: DEFAULT_PAGE_NUMBER,
		}));
	};

	const handleClearFilters = () => {
		setFilters(getDefaultFilters());
	};

	const handlePageChange = useCallback((page: number) => {
		setFilters((prev) => ({
			...prev,
			page_number: page,
		}));
	}, []);

	const handleViewDetail = useCallback(
		(purchaseRequest: GetPurchaseRequestResponse) => {
			setSelectedPurchaseRequest(purchaseRequest);
			setActiveModal("view-purchase-request-details");
		},
		[],
	);

	const handleSendForReview = useCallback(
		(purchaseRequest: GetPurchaseRequestResponse) => {
			setSelectedPurchaseRequest(purchaseRequest);
			setActiveModal("send-purchase-request-for-review");
		},
		[],
	);

	const handleCloseModal = useCallback(() => {
		setActiveModal(null);
		setSelectedPurchaseRequest(null);
	}, []);

	const handleSendPurchaseRequestToReview = (type: ConfirmActionType, observation?: string) => {

		if (type !== "SEND") return;

		const purchaseRequestId = selectedPurchaseRequest?.purchase_request_id;
		if (!purchaseRequestId) return;

		const payload: SendPurchaseRequestToReviewPayload = {
			company_id: companyId,
			module_code: moduleCode,
			purchase_request_id: purchaseRequestId,
			comments: observation
		};

		SendPurchaseRequestToReview.mutate(payload, {
			onSuccess() {
				onRequestSuccess("Solicitud enviada a revisión con éxito.");
				setActiveModal(null);
				setSelectedPurchaseRequest(null);
			},
			onError(error) {
				const mappedError = getMappedError(error);
				onRequestError(mappedError.description);
			}
		})
	}

	return (
		<div className="flex flex-col gap-4">
			{(GetPurchaseRequests.isPending || GetPurchaseRequests.isFetching) && (
				<Loader title="Cargando solicitudes aprobadas..." />
			)}

			<div className="flex flex-col gap-4">
				<QuoteFilters
					key={`${companyId}-${currentBranchId}`}
					codeLabel="N° Solicitud"
					codeExample="MGA-EVE-01"
					defaultValues={defaultQuoteFilterForm}
					onApply={handleApplyFilters}
					onClear={handleClearFilters}
				/>

				<QuotesTable
					data={purchaseRequests}
					currentPage={currentPage}
					pageSize={resolvedPageSize}
					totalRecords={totalRecords}
					onPageChange={handlePageChange}
					isPaginationDisabled={GetPurchaseRequests.isFetching}
					onViewDetail={handleViewDetail}
					onSendForReview={handleSendForReview}
				/>

				<CreateQuoteModal
					isOpen={activeModal === "view-purchase-request-details"}
					onClose={handleCloseModal}
					purchaseRequest={selectedPurchaseRequest}
					onRequestError={onRequestError}
					onRequestSuccess={onRequestSuccess}
				/>

				<ConfirmModal
					type="SEND"
					title="¿Está seguro de enviar esta solicitud a revisión?"
					isOpen={activeModal === "send-purchase-request-for-review"}
					handleFinalAction={handleSendPurchaseRequestToReview}
					hasObservation={true}
					isObservationRequired={false}
					observationLabel="Comentarios"
					buttonActionLabel="Enviar"
					onClose={handleCloseModal}
					buttonActionClass={sendButtonClass}
					buttonCancelClass={cancelButtonClass}
					isLoading={SendPurchaseRequestToReview.isPending}
					disabled={SendPurchaseRequestToReview.isPending}
				/>
			</div>
		</div>
	);
}
