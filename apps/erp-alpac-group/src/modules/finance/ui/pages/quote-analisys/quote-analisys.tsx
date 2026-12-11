import { useCallback, useMemo, useState } from "react";
import { m } from "framer-motion";
import { Breadcrumb } from "@alpac/design-system";
import { useNavigate } from "react-router-dom";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { Loader } from "@app/shared/components/loaders/loader";
import { QuotesPageHeader } from "@app/modules/purchasing/ui/pages/quotes/components/quotes-page-header/quotes-page-header";
import { useQuoteAnalysisList } from "@app/modules/finance/ui/hooks/quotes-analysis/useQuoteAnalysisList";
import type { accountingReviewStatusType } from "@app/modules/finance/domain/enum/analysis-quotation/accounting-review-status";
import type { PriorityLevelType } from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import type { PurchaseRequestType } from "@app/modules/purchasing/domain/enums/purchase-request.enum";
import type { GetQuotesAnalysisRequest } from "@app/modules/finance/domain/ApiContract/requests/get-quote-analysis";
import type { RequisitionAccountingReviewDto } from "@app/modules/finance/domain/ApiContract/responses/get-quotes-analysis";
import type { QuoteAnalysisFiltersValues } from "@app/modules/finance/ui/pages/quote-analisys/components/quote-analysis-filters/types/quote-analysis-filters.types";
import type { SendReviewModalConfirmPayload } from "@app/modules/finance/ui/pages/quote-analisys/components/send-review-modal/send-review-modal.types";
import { QuoteAnalysisFilters } from "@app/modules/finance/ui/pages/quote-analisys/components/quote-analysis-filters/quote-analysis-filters";
import { QuoteAnalysisTable } from "@app/modules/finance/ui/pages/quote-analisys/components/quote-analysis-table/quote-analysis-table";
import { SendReviewModal } from "@app/modules/finance/ui/pages/quote-analisys/components/send-review-modal/send-review-modal";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { AnnulModal } from "@app/shared/components/annul-modal/annul-modal";
import { fetchAndOpenQuoteAnalysisPdf } from "@app/modules/finance/ui/pages/quote-analisys/templates/quote-analysis.generate";

const DEFAULT_PAGE_NUMBER = 1;
const DEFAULT_PAGE_SIZE = 10;

export function QuoteAnalisys() {
	const navigate = useNavigate();
	const { baseUrl } = useBaseUrl();
	const { getMappedError } = useMappedError();
	const { companyId, moduleCode } = useUserStore();
	const [pageNumber, setPageNumber] = useState(DEFAULT_PAGE_NUMBER);
	const [appliedCode, setAppliedCode] = useState("");
	const [appliedStatus, setAppliedStatus] = useState<accountingReviewStatusType | "">("");
	const [appliedPriorityLevel, setAppliedPriorityLevel] = useState<PriorityLevelType | "">("");
	const [appliedRequestType, setAppliedRequestType] = useState<PurchaseRequestType | "">("");
	const [appliedAreaId, setAppliedAreaId] = useState("");
	const [appliedBranchId, setAppliedBranchId] = useState("");
	const [pendingReview, setPendingReview] =
		useState<RequisitionAccountingReviewDto | null>(null);
	const [annulTarget, setAnnulTarget] =
		useState<RequisitionAccountingReviewDto | null>(null);
	const { AlertComponent, handleRequestSuccess, handleRequestError } =
		useAlertState();
		const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
	const payloadGetQuoteAnalysis = useMemo<GetQuotesAnalysisRequest>(
		() => ({
			company_id: companyId,
			module_code: moduleCode,
			page_number: pageNumber,
			...(appliedCode && { code: appliedCode }),
			...(appliedStatus && { status: appliedStatus }),
			...(appliedPriorityLevel && { priority_level: appliedPriorityLevel }),
			...(appliedRequestType && { request_type: appliedRequestType }),
			...(appliedAreaId && { area_id: appliedAreaId }),
			...(appliedBranchId && { branch_id: appliedBranchId }),
		}),
		[
			companyId,
			moduleCode,
			pageNumber,
			appliedCode,
			appliedStatus,
			appliedPriorityLevel,
			appliedRequestType,
			appliedAreaId,
			appliedBranchId,
		],
	);

	const { GetQuoteAnalysis, SendReviewToManagement, AnnulQuoteAnalysis } =
		useQuoteAnalysisList({
			payloadGetQuoteAnalysis,
		});

	const { data: quoteAnalysis, isLoading, isFetching } = GetQuoteAnalysis;
	const quotes = quoteAnalysis?.data ?? [];
	const totalRecords = quoteAnalysis?.total ?? 0;
	const currentPage = quoteAnalysis?.page_number ?? pageNumber;
	const resolvedPageSize = quoteAnalysis?.page_size ?? DEFAULT_PAGE_SIZE;

	const handleApplyFilters = useCallback(
		(filters: QuoteAnalysisFiltersValues) => {
			setAppliedCode(filters.code);
			setAppliedStatus(filters.status);
			setAppliedPriorityLevel(filters.priority_level);
			setAppliedRequestType(filters.request_type);
			setAppliedAreaId(filters.area_id);
			setAppliedBranchId(filters.branch_id);
			setPageNumber(DEFAULT_PAGE_NUMBER);
		},
		[],
	);

	const handleClearFilters = useCallback(() => {
		setAppliedCode("");
		setAppliedStatus("");
		setAppliedPriorityLevel("");
		setAppliedRequestType("");
		setAppliedAreaId("");
		setAppliedBranchId("");
		setPageNumber(DEFAULT_PAGE_NUMBER);
	}, []);

	const handlePageChange = useCallback((page: number) => {
		setPageNumber(page);
	}, []);

	const handleViewDetail = useCallback(
		(row: { purchase_requests_reviewed_accounting_id: string }) => {
			navigate(
				`${baseUrl}/finance/analisys/${row.purchase_requests_reviewed_accounting_id}`,
			);
		},
		[navigate, baseUrl],
	);

	const handleSendToReview = useCallback((row: RequisitionAccountingReviewDto) => {
		setPendingReview(row);
	}, []);

	const handleAnnulReview = useCallback((row: RequisitionAccountingReviewDto) => {
		setAnnulTarget(row);
	}, []);

	const handleGeneratePdf = useCallback(
		async (row: RequisitionAccountingReviewDto) => {
			if (!companyId || !moduleCode || isGeneratingPdf) return;

			try {
				setIsGeneratingPdf(true);
				await fetchAndOpenQuoteAnalysisPdf({
					companyId,
					moduleCode,
					purchaseRequestsReviewedAccountingId:
						row.purchase_requests_reviewed_accounting_id,
				});
			} catch {
				handleRequestError(
					"Error al generar el PDF del análisis comparativo.",
				);
			} finally {
				setIsGeneratingPdf(false);
			}
		},
		[companyId, handleRequestError, isGeneratingPdf, moduleCode],
	);

	const handleCloseSendModal = useCallback(() => {
		if (SendReviewToManagement.isPending) return;
		setPendingReview(null);
	}, [SendReviewToManagement.isPending]);

	const handleCloseAnnulModal = useCallback(() => {
		if (AnnulQuoteAnalysis.isPending) return;
		setAnnulTarget(null);
	}, [AnnulQuoteAnalysis.isPending]);

	const handleConfirmSendToReview = useCallback(
		(payload: SendReviewModalConfirmPayload) => {
			if (!pendingReview || !companyId || !moduleCode) return;

			SendReviewToManagement.mutate(
				{
					company_id: companyId,
					module_code: moduleCode,
					purchase_requests_reviewed_accounting_id: pendingReview.purchase_requests_reviewed_accounting_id,
					comments: payload.comments,
					is_approved: payload.isApproved,
				},
				{
					onSuccess: () => {
						setPendingReview(null);
						handleRequestSuccess("La solicitud se envió a revisión gerencial.");
					},
					onError: (error) => {
						const errorMessage = getMappedError(error);
						handleRequestError(errorMessage.description ?? "Error al enviar la solicitud a revisión gerencial.");
					},
				},
			);
		},
		[
			SendReviewToManagement,
			companyId,
			getMappedError,
			handleRequestSuccess,
			handleRequestError,
			getMappedError,
			moduleCode,
			pendingReview,
		],
	);

	const handleConfirmAnnul = useCallback(
		(data: { scope: number; reason: string }) => {
			if (!annulTarget || !companyId || !moduleCode) return;

			AnnulQuoteAnalysis.mutate(
				{
					company_id: companyId,
					module_code: moduleCode,
					purchase_requests_reviewed_accounting_id: annulTarget.purchase_requests_reviewed_accounting_id,
					scope: data.scope,
					reason: data.reason,
				},
				{
					onSuccess: () => {
						setAnnulTarget(null);
						handleRequestSuccess(
							data.scope === 1
								? "Se retornó la solicitud a compras para re-cotizar exitosamente."
								: "Se anuló el proceso de compra definitivamente."
						);
					},
					onError: (error) => {
						const errorMessage = getMappedError(error);
						handleRequestError(errorMessage.description ?? "Error al anular la revisión contable.");
					},
				}
			);
		},
		[
			AnnulQuoteAnalysis,
			annulTarget,
			companyId,
			getMappedError,
			handleRequestError,
			handleRequestSuccess,
			moduleCode,
		]
	);

	const pendingLabel =
		pendingReview?.sent_by_user_information?.fullname?.trim() ||
		"esta solicitud";

	return (
		<m.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -20 }}
			transition={{ duration: 0.5 }}
			className="flex flex-col gap-4 sm:gap-6 min-w-0 w-full"
		>
			{(isLoading || isGeneratingPdf) && (
				<Loader
					title={
						isGeneratingPdf
							? "Generando PDF del análisis..."
							: "Cargando análisis de cotizaciones..."
					}
				/>
			)}

			<div className="flex justify-start">
				<Breadcrumb
					items={[
						{
							label: "Dashboard",
							url: `${baseUrl}/`,
							onClick: (url) => navigate(url),
						},
						{
							label: "Análisis comparativo",
							url: `${baseUrl}/finance/analisys`,
							onClick: (url) => navigate(url),
						},
					]}
				/>
			</div>

			<QuotesPageHeader
				title="Análisis comparativo"
				subtitle="Revise y compare las solicitudes de cotización enviadas a revisión contable"
			/>

			<QuoteAnalysisFilters
				onApply={handleApplyFilters}
				onClear={handleClearFilters}
			/>

			<QuoteAnalysisTable
				data={quotes}
				currentPage={currentPage}
				totalRecords={totalRecords}
				pageSize={resolvedPageSize}
				onPageChange={handlePageChange}
				isFetching={isFetching || isGeneratingPdf}
				onViewDetail={handleViewDetail}
				onSendToReview={handleSendToReview}
				onAnnul={handleAnnulReview}
				onGeneratePdf={handleGeneratePdf}
			/>

			<SendReviewModal
				isOpen={Boolean(pendingReview)}
				pendingLabel={pendingLabel}
				isSubmitting={SendReviewToManagement.isPending}
				onClose={handleCloseSendModal}
				onConfirm={handleConfirmSendToReview}
			/>

			<AnnulModal
				isOpen={Boolean(annulTarget)}
				title="Anular / Retornar Revisión Contable"
				description="Seleccione si desea retornar la cotización a compras para re-cotizar o anular definitivamente el trámite."
				showScopeSelection={true}
				isSubmitting={AnnulQuoteAnalysis.isPending}
				onClose={handleCloseAnnulModal}
				onConfirm={handleConfirmAnnul}
			/>

			{AlertComponent}
		</m.div>
	);
}
