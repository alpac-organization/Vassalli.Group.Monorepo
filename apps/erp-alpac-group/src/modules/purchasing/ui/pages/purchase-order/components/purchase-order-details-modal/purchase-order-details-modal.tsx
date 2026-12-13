import { Fragment, useState } from "react";
import {
	Badges,
	Button,
	Modal,
	ScrollArea,
	SectionHeader,
} from "@alpac/design-system";
import {
	BuildingIcon,
	FileTextIcon,
	PackageIcon,
	TruckIcon,
	UserIcon,
} from "lucide-react";

import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { PurchaseRequestDestinationEnum } from "@app/modules/purchasing/domain/enums/purchase-request-destination.enum";
import { PurchaseOrderDocumentModal } from "@app/modules/purchasing/ui/pages/purchase-order/components/purchase-order-document-modal/purchase-order-document-modal";
import { ModalSection } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/components/modal-section/modal-section";
import { OrderProductsState } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/components/order-products-state/order-products-state";
import { OrderProductsTable } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/components/order-products-table/order-products-table";
import { useProcessInventoryEntryModalData } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/hooks/useProcessInventoryEntryModalData";
import { DOCUMENT_CODE_BADGE_COLORS } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/process-inventory-entry-modal.constants";
import {
	getPriorityLevelBadge,
	resolvePurchaseOrderStatusBadge,
} from "@app/modules/purchasing/ui/pages/purchase-order/utils/purchase-order-status.variants";
import { purchaseRequestTypeBadgeVariants } from "@app/modules/purchasing/ui/pages/purchase-requests/purchase-request.variants";

import type { PurchaseOrderDetailsProps } from "@app/modules/purchasing/ui/pages/purchase-order/components/purchase-order-details-modal/purchase-order-details-modal.types";

const ICON_CLASS = "text-slate-500 dark:text-slate-300";

export const PurchaseOrderDetailsModal = ({
	isOpen,
	onClose,
	purchaseOrder,
}: PurchaseOrderDetailsProps) => {
	const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);

	const {
		detail,
		items,
		products,
		summary,
		isLoading,
		isError,
		errorMessage,
		refetch,
	} = useProcessInventoryEntryModalData({
		isOpen,
		order: purchaseOrder,
	});

	const proformaNumber =
		items
			.map((item) => item.quotation?.proforma_number?.trim())
			.find((value) => Boolean(value)) ?? "";

	const orderStatusVariant = resolvePurchaseOrderStatusBadge(
		detail?.status ?? purchaseOrder?.status,
	);
	const priorityBadge = getPriorityLevelBadge(
		purchaseOrder?.purchase_request?.priority_level,
	);
	const requestTypeKey = purchaseOrder?.purchase_request?.request_type;
	const requestTypeVariant =
		purchaseRequestTypeBadgeVariants[
			requestTypeKey as keyof typeof purchaseRequestTypeBadgeVariants
		] ?? purchaseRequestTypeBadgeVariants.default;

	const destinationLabel =
		purchaseOrder?.purchase_request?.destination ===
		PurchaseRequestDestinationEnum.ServiceOrder.textValue
			? "Inventario de operaciones"
			: (Object.values(PurchaseRequestDestinationEnum).find(
					(d) => d.textValue === purchaseOrder?.purchase_request?.destination,
				)?.label ??
				purchaseOrder?.purchase_request?.destination ??
				"—");

	const requestDateLabel = purchaseOrder?.purchase_request?.request_date
		? formatDateToSpanishWords(purchaseOrder.purchase_request.request_date)
		: "—";
	const revisionDateLabel = purchaseOrder?.purchase_request?.revision_date
		? formatDateToSpanishWords(purchaseOrder.purchase_request.revision_date)
		: "—";

	const sentByArea = summary.senderWorkArea?.trim();

	const requestedByUser = detail?.requested_by_user_information;
	const requestedByName = requestedByUser?.fullname?.trim() || "";
	const requestedByAvatar = requestedByUser?.picture_url?.trim() || undefined;

	const approvedByUser = detail?.approved_by_user_information;
	const approvedByName = approvedByUser?.fullname?.trim() || "";
	const approvedByAvatar = approvedByUser?.picture_url?.trim() || undefined;

	const accountingReviewer = detail?.accounting_reviewer_user_information;
	const accountingReviewerName = accountingReviewer?.fullname?.trim() || "";
	const accountingReviewerAvatar =
		accountingReviewer?.picture_url?.trim() || undefined;
	const accountingReviewedAtLabel = detail?.accounting_reviewed_at
		? formatDateToSpanishWords(detail.accounting_reviewed_at)
		: "—";

	const managementReviewer =
		detail?.management_reviewer_user_information ??
		detail?.reviewer_user_information;
	const managementReviewerName = managementReviewer?.fullname?.trim() || "";
	const managementReviewerAvatar =
		managementReviewer?.picture_url?.trim() || undefined;
	const managementReviewedAtLabel = detail?.management_reviewed_at
		? formatDateToSpanishWords(detail.management_reviewed_at)
		: "—";

	const processedByUser = detail?.processed_by_user_information;
	const processedByName = processedByUser?.fullname?.trim() || "";
	const processedByAvatar = processedByUser?.picture_url?.trim() || undefined;
	const processedAtLabel = detail?.processed_at
		? formatDateToSpanishWords(detail.processed_at)
		: "—";

	const orderComments =
		detail?.comments?.trim() || purchaseOrder?.comments?.trim() || "";
	const purchaseRequestConcept =
		detail?.purchase_request_concept?.trim() || "";
	const hasProducts = products.rows.length > 0;

	return (
		<>
			<Modal
				isOpen={isOpen}
				onClose={onClose}
				variant="default"
				size="7xl"
				panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
				contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
			>
				<ScrollArea contentClassName="pb-4">
					<div className="flex flex-col gap-5" aria-busy={isLoading}>
						<div className="pr-10">
							<SectionHeader
								title={
									summary.orderCode && summary.orderCode !== "—"
										? `Orden de compra: ${summary.orderCode.toUpperCase()}`
										: "Detalle de orden de compra"
								}
								subtitle="Consulta la información general, los responsables de la requisición y los productos de la orden de compra."
							>
								<span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
									<span>Estado:</span>
									<Badges
										label={orderStatusVariant.label || "—"}
										color={orderStatusVariant.badgeColor}
										className="whitespace-nowrap"
									/>
								</span>

								<span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
									<span>Prioridad:</span>
									<Badges
										label={priorityBadge.label}
										color={priorityBadge.color}
										className="whitespace-nowrap"
									/>
								</span>

								<span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
									<span>Tipo de solicitud:</span>
									<Badges
										label={requestTypeVariant.label || requestTypeKey || "—"}
										color={requestTypeVariant.badgeColor}
										className="whitespace-nowrap"
									/>
								</span>

								{summary.requestCode && summary.requestCode !== "—" ? (
									<span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
										<span>Solicitud de compra:</span>
										<Badges
											label={summary.requestCode.toUpperCase()}
											color={DOCUMENT_CODE_BADGE_COLORS.request}
											className="whitespace-nowrap"
										/>
									</span>
								) : null}
							</SectionHeader>
						</div>

						{isLoading ? (
							<OrderProductsState variant="loading" />
						) : isError ? (
							<OrderProductsState
								variant="error"
								message={errorMessage ?? undefined}
								onRetry={() => void refetch()}
							/>
						) : (
							<Fragment>
								<div className="flex flex-col gap-3">
									<SectionHeader
										title="Información general"
										subtitle="Datos del proveedor, destino, proforma, remitente y observaciones de la orden de compra."
									/>

									<div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
										<div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
											{processedByName || processedAtLabel !== "—" ? (
												<DetailField
													label="Orden procesada por"
													value={processedByName || "—"}
													description={
														processedAtLabel !== "—"
															? `Procesada: ${processedAtLabel}`
															: undefined
													}
													avatar={
														processedByName
															? {
																	label: processedByName,
																	pictureUrl: processedByAvatar,
																}
															: undefined
													}
													icon={
														processedByName ? undefined : (
															<UserIcon size={18} className={ICON_CLASS} aria-hidden />
														)
													}
												/>
											) : null}

											<DetailField
												label="Proveedor"
												value={summary.supplierName || "—"}
												description={
													proformaNumber
														? `N° Proforma: ${proformaNumber}`
														: undefined
												}
												icon={<TruckIcon size={18} className={ICON_CLASS} aria-hidden />}
											/>

											<DetailField
												label="Área y destino"
												value={sentByArea || "—"}
												description={
													destinationLabel !== "—"
														? destinationLabel
														: undefined
												}
												icon={<BuildingIcon size={18} className={ICON_CLASS} aria-hidden />}
											/>

											{orderComments ? (
												<DetailField
													label="Comentarios"
													value={
														<span className="whitespace-pre-line">
															{orderComments}
														</span>
													}
													icon={<FileTextIcon size={18} className={ICON_CLASS} aria-hidden />}
													containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
												/>
											) : null}
										</div>
									</div>
								</div>

								<div className="flex flex-col gap-3">
									<SectionHeader
										title="Información de la requisición"
										subtitle="Responsables y fechas del flujo de la solicitud de compra y procesamiento de la orden."
									/>

									<div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
										<div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
											<DetailField
												label="Solicitado por"
												value={requestedByName || "—"}
												description={
													requestDateLabel !== "—"
														? `Solicitada: ${requestDateLabel}`
														: undefined
												}
												avatar={
													requestedByName
														? {
																label: requestedByName,
																pictureUrl: requestedByAvatar,
															}
														: undefined
												}
												icon={
													requestedByName ? undefined : (
														<UserIcon size={18} className={ICON_CLASS} aria-hidden />
													)
												}
											/>

											<DetailField
												label="Aprobado por (Jefe)"
												value={approvedByName || "—"}
												description={
													revisionDateLabel !== "—"
														? `Aprobada: ${revisionDateLabel}`
														: undefined
												}
												avatar={
													approvedByName
														? {
																label: approvedByName,
																pictureUrl: approvedByAvatar,
															}
														: undefined
												}
												icon={
													approvedByName ? undefined : (
														<UserIcon size={18} className={ICON_CLASS} aria-hidden />
													)
												}
											/>

											<DetailField
												label="Revisado en Finanzas"
												value={accountingReviewerName || "—"}
												description={
													accountingReviewedAtLabel !== "—"
														? `Revisada: ${accountingReviewedAtLabel}`
														: undefined
												}
												avatar={
													accountingReviewerName
														? {
																label: accountingReviewerName,
																pictureUrl: accountingReviewerAvatar,
															}
														: undefined
												}
												icon={
													accountingReviewerName ? undefined : (
														<UserIcon size={18} className={ICON_CLASS} aria-hidden />
													)
												}
											/>

											<DetailField
												label="Revisado en Gerencia"
												value={managementReviewerName || "—"}
												description={
													managementReviewedAtLabel !== "—"
														? `Aprobada: ${managementReviewedAtLabel}`
														: undefined
												}
												avatar={
													managementReviewerName
														? {
																label: managementReviewerName,
																pictureUrl: managementReviewerAvatar,
															}
														: undefined
												}
												icon={
													managementReviewerName ? undefined : (
														<UserIcon size={18} className={ICON_CLASS} aria-hidden />
													)
												}
											/>

											<DetailField
												label="Concepto de la requisición"
												value={
													purchaseRequestConcept ? (
														<span className="whitespace-pre-line">
															{purchaseRequestConcept}
														</span>
													) : (
														"—"
													)
												}
												icon={<FileTextIcon size={18} className={ICON_CLASS} aria-hidden />}
												containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
											/>
										</div>
									</div>
								</div>

								{hasProducts ? (
									<OrderProductsTable
										rows={products.rows}
										hasMixedCurrency={products.hasMixedCurrency}
									/>
								) : (
									<ModalSection
										title="Productos"
										icon={<PackageIcon size={16} aria-hidden />}
									>
										<OrderProductsState
											variant="empty"
											message="Esta orden de compra no tiene productos registrados."
										/>
									</ModalSection>
								)}
							</Fragment>
						)}
					</div>
				</ScrollArea>

				<footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
					<Button
						type="button"
						label="Cerrar"
						size="giant"
						onClick={onClose}
						className="h-11! w-full! rounded-md! bg-slate-500! px-6! text-[15px]! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
					/>

					<Button
						type="button"
						label="Generar documento"
						size="giant"
						onClick={() => setIsDocumentModalOpen(true)}
						disabled={isLoading || isError || !detail}
						className="h-11! w-full! rounded-md! bg-alpac-primary-500! px-6! text-[15px]! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
					/>
				</footer>
			</Modal>

			<PurchaseOrderDocumentModal
				isOpen={isDocumentModalOpen}
				onClose={() => setIsDocumentModalOpen(false)}
				purchaseOrderId={purchaseOrder?.purchase_order_id ?? ""}
				details={detail}
			/>
		</>
	);
};
