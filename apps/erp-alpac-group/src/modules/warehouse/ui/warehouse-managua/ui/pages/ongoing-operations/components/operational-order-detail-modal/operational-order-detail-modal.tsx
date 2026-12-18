import { useMemo, useState } from "react";
import { Badges, Modal } from "@alpac/design-system";
import { FileText } from "lucide-react";
import { SnowfallOverlay } from "@app/shared/components/snowfall-overlay/snowfall-overlay";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useOperationalOrders } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useOperationalOrders";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { parseOperationalOrderAdditionalData } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { getOperationalOrderStatusLabel } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";
import type { OperationalOrderDetailModalProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/types/operational-order-detail-modal.types";
import { OperationalOrderDetailBody } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/operational-order-detail-body";
import {
	buildDetailModalTitle,
	mapEvidenceImages,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/utils/operational-order-detail.utils";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";

export function OperationalOrderDetailModal({
	isOpen,
	onClose,
	orderId,
	onSuccess,
	onNavigateToOrder,
}: OperationalOrderDetailModalProps) {
	const { companyId, moduleCode } = useUserStore();
	const { getMappedError } = useMappedError();
	const { handleRequestError, handleRequestSuccess } = useAlertState();

	const detailPayload = useMemo(
		() =>
			isOpen && orderId && companyId && moduleCode
				? {
						company_id: companyId,
						module_code: moduleCode,
						operational_order_id: orderId,
					}
				: null,
		[isOpen, orderId, companyId, moduleCode],
	);

	const { GetOperationalOrderDetail, UpdateOperationalOrderInformation } =
		useOperationalOrders({
			detailPayload,
		});

	const { data: detail, isLoading, refetch } = GetOperationalOrderDetail;

	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [isDocumentNumberVisible, setIsDocumentNumberVisible] = useState(true);

	const parsedAdditionalData = useMemo(
		() =>
			parseOperationalOrderAdditionalData(
				detail?.reception_entrance_information?.additional_data,
			),
		[detail?.reception_entrance_information?.additional_data],
	);

	const evidenceImages = useMemo(
		() => mapEvidenceImages(parsedAdditionalData),
		[parsedAdditionalData],
	);

	const handleSave = async (values: {
		description?: string | null;
		document_number?: string | null;
		shipping_company?: string | null;
		sender?: string | null;
		is_alerted?: boolean | null;
		is_in_transit?: boolean | null;
		package_amount?: number | null;
		merchandise_weight?: number | null;
		agency_id?: string | null;
		billing_mode?: string | null;
		consignees?: Array<{ customer_id: string }>;
		remove_consignees?: string[];
		merchandises?: Array<{
			merchandise?: string | null;
			merchandise_description?: string | null;
			quantity?: number | null;
			weight?: number | null;
			package_count?: number | null;
			merchandise_id?: string | null;
			merchandise_presentation_id?: string | null;
			consignee_customer_id?: string | null;
		}>;
	}) => {
		if (!orderId || !companyId || !moduleCode) return;
		setIsSaving(true);
		try {
			await UpdateOperationalOrderInformation.mutateAsync({
				company_id: companyId,
				module_code: moduleCode,
				operational_order_id: orderId,
				description: values.description?.trim() || null,
				document_number: values.document_number?.trim() || null,
				shipping_company: values.shipping_company?.trim() || null,
				sender: values.sender?.trim() || null,
				is_alerted: values.is_alerted ?? null,
				is_in_transit: values.is_in_transit ?? null,
				package_amount: values.package_amount ?? null,
				merchandise_weight: values.merchandise_weight ?? null,
				agency_id: values.agency_id || null,
				billing_mode: values.billing_mode || null,
				consignees: values.consignees,
				remove_consignees: values.remove_consignees,
				merchandises: values.merchandises as any,
			});
			handleRequestSuccess("Información actualizada correctamente.");
			setIsEditing(false);
			refetch();
			onSuccess?.();
		} catch (error) {
			const mapped = getMappedError(error as ApiErrorResponse);
			handleRequestError(
				mapped?.description || "Error al actualizar la información.",
			);
		} finally {
			setIsSaving(false);
		}
	};

	const renderContent = () => {
		if (isLoading) {
			return (
				<div className="px-3 py-16 text-center">
					<Loader title="Cargando detalle de la orden operacional..." />
				</div>
			);
		}

		if (!detail) {
			return (
				<div className="px-3 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
					No se encontró información para la orden operacional seleccionada.
				</div>
			);
		}

		return (
			<OperationalOrderDetailBody
				detail={detail}
				evidenceImages={evidenceImages}
				onClose={() => {
					setIsEditing(false);
					onClose();
				}}
				isEditing={isEditing}
				onEditToggle={setIsEditing}
				onSave={handleSave}
				onCancel={() => setIsEditing(false)}
				isSaving={isSaving}
				onSelectSibling={(id) => {
					setIsEditing(false);
					onClose();
					setTimeout(() => onNavigateToOrder?.(id), 120);
				}}
				onDocumentNumberVisibilityChange={setIsDocumentNumberVisible}
			/>
		);
	};

	return (
		<Modal
			isOpen={isOpen && Boolean(orderId)}
			onClose={() => {
				setIsEditing(false);
				onClose();
			}}
			variant="default"
			size="5xl"
			overlay={<SnowfallOverlay />}
			title={
				<div className="flex items-center gap-3 min-w-0">
					<span className="truncate">{buildDetailModalTitle(detail?.po_code)}</span>
					{detail?.status != null && (
						<Badges
							label={getOperationalOrderStatusLabel(detail.status)}
							color="warning"
							className="bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-800 w-fit! px-2.5! py-0.5! text-xs font-semibold"
						/>
					)}
					{!isDocumentNumberVisible && detail?.document_number ? (
						<span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-300 whitespace-nowrap">
							<FileText size={14} className="shrink-0" />
							<span className="truncate max-w-[220px]">{detail.document_number}</span>
						</span>
					) : null}
				</div>
			}
			description="Consulta la información general, cliente, centro de costo y recepción asociada a la orden."
			panelClassName={[
				"flex max-h-[min(94dvh,50rem)] flex-col overflow-hidden",
				"!mx-2 !my-2 sm:!mx-4 sm:!my-6",
				"rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
			].join(" ")}
			contentClassName="flex min-h-0 flex-1 flex-col"
		>
			<div className="flex min-h-0 min-w-0 flex-1 flex-col">
				{renderContent()}
			</div>
		</Modal>
	);
}