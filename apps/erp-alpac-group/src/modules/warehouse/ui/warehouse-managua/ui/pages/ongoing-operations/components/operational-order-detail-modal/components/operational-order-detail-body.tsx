import { Button } from "@alpac/design-system";
import { Pencil, XIcon } from "lucide-react";
import { useRef } from "react";
import type { ImagePayload } from "@app/shared/components/image-preview-gallery/image-preview-gallery";
import type { AdditionalDataDocumentNumber } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control-detail";
import type { GetOperationalOrderDetailResponse } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-order-detail-response";
import { GeneralInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/general-information-section";
import { ReceptionInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/reception-information-section";
import { TransportInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/transport-information-section";
import { ConsolidatedInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/consolidated-information-section";
import { EvidenceInformationSection } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/ongoing-operations/components/operational-order-detail-modal/components/evidence-information-section";

type OperationalOrderDetailBodyProps = {
	detail: GetOperationalOrderDetailResponse;
	documentNumbers: AdditionalDataDocumentNumber[];
	evidenceImages: ImagePayload[];
	onClose: () => void;
	isEditing?: boolean;
	onEditToggle?: (editing: boolean) => void;
	onSave?: (values: {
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
	}) => void;
	onCancel?: () => void;
	isSaving?: boolean;
};

export function OperationalOrderDetailBody({
	detail,
	documentNumbers,
	evidenceImages,
	onClose,
	isEditing = false,
	onEditToggle,
	onSave,
	onCancel,
	isSaving = false,
}: OperationalOrderDetailBodyProps) {
	const receptionInfo = detail.reception_entrance_information;
	const transportInfo =
		receptionInfo?.reception_transport_entrance_information;

	const generalRef = useRef<{ save: () => void }>(null);

	return (
		<>
			<div className="scrollbar-dashboard min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pr-1">
				<div className="flex flex-col gap-5 pb-2">
					<GeneralInformationSection
						ref={generalRef}
						detail={detail}
						isEditing={isEditing}
						onSave={onSave}
						onCancel={onCancel}
						isSaving={isSaving}
					/>
					{receptionInfo ? (
						<ReceptionInformationSection
							receptionInfo={receptionInfo}
						/>
					) : null}
					{transportInfo ? (
						<TransportInformationSection
							transportInfo={transportInfo}
							containerNumber={receptionInfo?.container_number}
						/>
					) : null}
					<ConsolidatedInformationSection
						isConsolidated={detail.is_consolidated}
						documentNumbers={documentNumbers}
						consolidatedGroup={detail.consolidated_group}
					/>
					<EvidenceInformationSection images={evidenceImages} />
				</div>
			</div>

			<div className="-mx-4 -mb-4 mt-0 shrink-0 border-t border-t-slate-300 bg-white px-4 py-4 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6 rounded-b-xl">
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
					{isEditing ? (
						<>
							<Button
								type="button"
								label={isSaving ? "Guardando..." : "Guardar"}
								size="giant"
								disabled={isSaving}
								onClick={() => generalRef.current?.save()}
								className="text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
							/>
							<Button
								type="button"
								label="Cancelar"
								size="giant"
								disabled={isSaving}
								onClick={onCancel}
								className="text-[15px]! rounded-md! text-slate-500! hover:bg-slate-200! bg-slate-500! dark:bg-slate-700! dark:text-slate-300! dark:hover:bg-slate-600!"
							/>
						</>
					) : (
						<Button
							type="button"
							label="Editar"
							size="giant"
							icon={<Pencil size={20} />}
							onClick={() => onEditToggle?.(true)}
							className="text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
						/>
					)}
					<Button
						type="button"
						label="Cerrar"
						size="giant"
						isHiddenLabelOnMobile
						icon={<XIcon size={20} />}
						onClick={onClose}
						className="text-[15px]! rounded-md! text-slate-500! hover:bg-slate-200! bg-slate-500! dark:bg-slate-700! dark:text-slate-300! dark:hover:bg-slate-600!"
					/>
				</div>
			</div>
		</>
	);
}