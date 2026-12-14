import { Fragment, useEffect, useMemo, useState } from "react";
import {
	BuildingIcon,
	ClipboardCheck,
	FileTextIcon,
	InfoIcon,
	LayersIcon,
	TruckIcon,
	UserIcon,
} from "lucide-react";
import {
	Alert,
	Badges,
	Button,
	DataTable,
	Modal,
	ScrollArea,
	SectionHeader,
	type TableColumn,
} from "@alpac/design-system";

import { DetailField } from "@app/shared/components/detail-field/detail-field";

import { ModalSection } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/components/modal-section/modal-section";
import { OrderProductsState } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/components/order-products-state/order-products-state";
import { OrderProductsCount } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/components/order-products-count/order-products-count";
import { useProcessInventoryEntryModalData } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/hooks/useProcessInventoryEntryModalData";
import {
	DOCUMENT_CODE_BADGE_CLASS,
	DOCUMENT_CODE_BADGE_COLORS,
} from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/process-inventory-entry-modal.constants";
import {
	getPriorityLevelBadge,
	resolvePurchaseOrderStatusBadge,
} from "@app/modules/purchasing/ui/pages/purchase-order/utils/purchase-order-status.variants";
import { purchaseRequestTypeBadgeVariants } from "@app/modules/purchasing/ui/pages/purchase-requests/purchase-request.variants";
import { PurchaseRequestDestinationEnum } from "@app/modules/purchasing/domain/enums/purchase-request-destination.enum";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

import type { ConfirmPurchaseOrderItemPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/confirm-purchase-order-payload";
import type { OrderProductRowModel } from "@app/modules/purchasing/ui/pages/purchase-order/components/process-inventory-entry-modal/process-inventory-entry-modal.types";
import type { ProcessPurchaseOrderModalProps } from "./process-purchase-order-modal.types";

type EditableOrderProductRow = OrderProductRowModel & {
	unitMeasureLabel: string;
	requestedQty: number;
	unitPrice: number;
	rawValue: string;
	parsedQty: number;
	remaining: number;
	subtotal: number;
	error: string | null;
};

const sanitizeDecimalInput = (raw: string): string => {
	const normalized = raw.replace(",", ".").replace(/[^0-9.]/g, "");
	const firstDot = normalized.indexOf(".");
	if (firstDot === -1) return normalized;
	const intPart = normalized.slice(0, firstDot);
	const decPart = normalized.slice(firstDot + 1).replace(/\./g, "").slice(0, 2);
	return `${intPart}.${decPart}`;
};

const formatQuantity = (value: number): string =>
	new Intl.NumberFormat("en-US", {
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	}).format(value);

const formatMoney = (value: number): string =>
	new Intl.NumberFormat("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(value);

const round2 = (value: number): number => Math.round(value * 100) / 100;

const ICON_CLASS = "text-slate-500 dark:text-slate-300";

export const ProcessPurchaseOrderModal = ({
	isOpen,
	order,
	isLoading = false,
	onClose,
	onConfirm,
}: ProcessPurchaseOrderModalProps) => {
	const [quantitiesByItemId, setQuantitiesByItemId] = useState<
		Record<string, string>
	>({});

	const {
		detail,
		items,
		products,
		summary,
		isLoading: isDetailLoading,
		isError,
		errorMessage,
		refetch,
	} = useProcessInventoryEntryModalData({ isOpen, order });

	const itemsById = useMemo(() => {
		const map = new Map<string, (typeof items)[number]>();
		for (const item of items) {
			map.set(item.purchase_order_item_id, item);
		}
		return map;
	}, [items]);

	useEffect(() => {
		if (!isOpen) {
			setQuantitiesByItemId({});
			return;
		}
		if (!detail?.items) return;

		const initial: Record<string, string> = {};
		for (const item of detail.items) {
			initial[item.purchase_order_item_id] = String(item.quantity);
		}
		setQuantitiesByItemId(initial);
	}, [isOpen, detail?.purchase_order_id, detail?.items]);

	const statusVariant = resolvePurchaseOrderStatusBadge(order?.status);
	const priorityBadge = getPriorityLevelBadge(
		order?.purchase_request?.priority_level,
	);
	const requestTypeKey = order?.purchase_request?.request_type;
	const requestTypeVariant =
		purchaseRequestTypeBadgeVariants[
			requestTypeKey as keyof typeof purchaseRequestTypeBadgeVariants
		] ?? purchaseRequestTypeBadgeVariants.default;
	const destinationLabel =
		order?.purchase_request?.destination ===
		PurchaseRequestDestinationEnum.ServiceOrder.textValue
			? "Inventario de operaciones"
			: (Object.values(PurchaseRequestDestinationEnum).find(
					(d) => d.textValue === order?.purchase_request?.destination,
				)?.label ??
				order?.purchase_request?.destination ??
				"—");
	const requestDateLabel = order?.purchase_request?.request_date
		? formatDateToSpanishWords(order.purchase_request.request_date)
		: "—";
	const revisionDateLabel = order?.purchase_request?.revision_date
		? formatDateToSpanishWords(order.purchase_request.revision_date)
		: "—";
	const sentByUser = summary.sentBy ?? order?.sent_by_user_information;
	const sentByName = sentByUser?.fullname?.trim() || "";
	const sentByEmail = sentByUser?.email?.trim() || "";
	const sentByAvatar = sentByUser?.picture_url?.trim() || undefined;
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
	const orderComments = detail?.comments?.trim() || order?.comments?.trim();
	const purchaseRequestConcept = detail?.purchase_request_concept?.trim() || "";
	const hasProducts = products.rows.length > 0;

	const evaluation = useMemo(() => {
		let totalProcessedQty = 0;
		let totalRemainingQty = 0;
		let remainingProductCount = 0;
		let totalAmount = 0;
		let hasErrors = false;

		const rows: EditableOrderProductRow[] = products.rows.map((row) => {
			const rawItem = itemsById.get(row.purchaseOrderItemId);
			const unitMeasureLabel =
				rawItem?.unit_measure_name?.trim() ||
				rawItem?.unit_measure_symbol?.trim() ||
				"—";
			const requestedQty = rawItem?.quantity ?? 0;
			const unitPrice = rawItem?.unit_price ?? 0;
			const rawValue =
				quantitiesByItemId[row.purchaseOrderItemId] ?? String(requestedQty);
			const parsed = rawValue.trim() === "" ? 0 : Number(rawValue);
			const isNumberValid = Number.isFinite(parsed);
			const isOutOfRange =
				!isNumberValid || parsed < 0 || parsed > requestedQty;

			if (isOutOfRange) {
				hasErrors = true;
			}

			const safeQty = isNumberValid
				? Math.max(0, Math.min(requestedQty, parsed))
				: 0;
			const remaining = round2(Math.max(0, requestedQty - safeQty));
			const subtotal = round2(safeQty * unitPrice);

			totalProcessedQty = round2(totalProcessedQty + safeQty);
			totalRemainingQty = round2(totalRemainingQty + remaining);
			if (remaining > 0) remainingProductCount += 1;
			totalAmount = round2(totalAmount + subtotal);

			return {
				...row,
				unitMeasureLabel,
				requestedQty,
				unitPrice,
				rawValue,
				parsedQty: safeQty,
				remaining,
				subtotal,
				error: !isNumberValid
					? "Cantidad inválida"
					: parsed < 0
						? "No puede ser negativa"
						: parsed > requestedQty
							? `Máximo ${formatQuantity(requestedQty)}`
							: null,
			};
		});

		return {
			rows,
			totalProcessedQty,
			totalRemainingQty,
			remainingProductCount,
			totalAmount,
			isPartial: remainingProductCount > 0,
			hasErrors,
		};
	}, [products.rows, itemsById, quantitiesByItemId]);

	const handleQuantityChange = (itemId: string, raw: string) => {
		setQuantitiesByItemId((prev) => ({
			...prev,
			[itemId]: sanitizeDecimalInput(raw),
		}));
	};

	const handleFillAll = () => {
		const next: Record<string, string> = {};
		for (const item of items) {
			next[item.purchase_order_item_id] = String(item.quantity);
		}
		setQuantitiesByItemId(next);
	};

	const handleClose = () => {
		if (isLoading) return;
		onClose();
	};

	const handleSubmit = () => {
		if (
			isLoading ||
			evaluation.hasErrors ||
			evaluation.totalProcessedQty <= 0
		) {
			return;
		}

		const payloadItems: ConfirmPurchaseOrderItemPayload[] = evaluation.rows.map(
			(row) => ({
				purchase_order_item_id: row.purchaseOrderItemId,
				quantity: round2(row.parsedQty),
			}),
		);

		onConfirm(payloadItems);
	};

	const columns = useMemo<TableColumn<EditableOrderProductRow>[]>(
		() => [
			{
				key: "productCode",
				label: "Código del producto",
				render: (row) => (
					<span
						className="inline-flex"
						title={`Código de producto: ${row.productCode}`}
					>
						<Badges
							label={row.productCode}
							color={DOCUMENT_CODE_BADGE_COLORS.product}
							className={DOCUMENT_CODE_BADGE_CLASS}
						/>
					</span>
				),
			},
			{
				key: "productName",
				label: "Producto",
				render: (row) => (
					<span className="block min-w-[9rem] max-w-[16rem] whitespace-normal break-words text-sm font-medium text-slate-800 dark:text-slate-100">
						{row.productName}
					</span>
				),
			},
			{
				key: "requestedQty",
				label: "Solicitado",
				render: (row) => (
					<span className="inline-flex items-baseline gap-1 whitespace-nowrap text-sm tabular-nums text-slate-700 dark:text-slate-200">
						<span className="font-medium">{formatQuantity(row.requestedQty)}</span>
						{row.unitMeasureLabel && row.unitMeasureLabel !== "—" ? (
							<span className="text-xs text-slate-500 dark:text-slate-400">
								{row.unitMeasureLabel}
							</span>
						) : null}
					</span>
				),
			},
			{
				key: "processedQty",
				label: "Cantidad a procesar",
				render: (row) => (
					<div className="flex flex-col items-center">
						<input
							type="text"
							inputMode="decimal"
							value={row.rawValue}
							disabled={isLoading}
							onChange={(e) =>
								handleQuantityChange(row.purchaseOrderItemId, e.target.value)
							}
							className={`w-28 rounded-md border px-2.5 py-1.5 text-center text-sm font-medium tabular-nums outline-none transition ${
								row.error
									? "border-red-500 bg-red-500/10 text-red-600 dark:text-red-300"
									: "border-slate-300 bg-white text-slate-900 focus:border-alpac-primary-500 dark:border-slate-600 dark:bg-[#1f242d] dark:text-white"
							}`}
						/>
						{row.error ? (
							<span className="mt-1 text-xs text-red-500">{row.error}</span>
						) : null}
					</div>
				),
			},
			{
				key: "remaining",
				label: "Restante (Sub-req.)",
				render: (row) => (
					<span
						className={`flex w-full justify-center text-sm font-semibold tabular-nums ${
							row.remaining > 0
								? "text-amber-600 dark:text-amber-400"
								: "text-slate-400 dark:text-slate-500"
						}`}
					>
						{formatQuantity(row.remaining)}
					</span>
				),
			},
			{
				key: "unitPriceLabel",
				label: "Precio unitario",
				render: (row) => (
					<span className="flex w-full justify-center whitespace-nowrap text-sm tabular-nums text-slate-700 dark:text-slate-200">
						{row.unitPriceLabel}
					</span>
				),
			},
			{
				key: "subtotal",
				label: "Subtotal",
				render: (row) => (
					<span className="flex w-full justify-center whitespace-nowrap text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
						{formatMoney(row.subtotal)}
					</span>
				),
			},
			{
				key: "costCenterLabel",
				label: "Centro de costo",
				render: (row) => (
					<span
						className="inline-flex whitespace-nowrap"
						title={row.costCenter?.description ?? undefined}
					>
						<Badges
							label={row.costCenterLabel}
							color="bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800"
							className="text-[12px]! px-2.5! py-1! font-semibold! tracking-wide"
						/>
					</span>
				),
			},
		],
		[isLoading],
	);

	const isConfirmDisabled =
		isLoading ||
		isDetailLoading ||
		isError ||
		!hasProducts ||
		evaluation.hasErrors ||
		evaluation.totalProcessedQty <= 0;

	const parentCode = order?.purchase_request?.code ?? "REQ";

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleClose}
			size="6xl"
			variant="default"
			panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
			contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
		>
			<ScrollArea contentClassName="pb-4">
				<div
					className="flex flex-col gap-5"
					aria-busy={isLoading || isDetailLoading}
				>
					<div className="pr-10">
						<SectionHeader
							title={
								summary.orderCode && summary.orderCode !== "—"
									? `Orden de compra: ${summary.orderCode.toUpperCase()}`
									: "Procesar orden de compra"
							}
							subtitle="Defina las cantidades a procesar en esta orden de compra (total o parcial)."
						>
							<span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
								<span>Estado:</span>
								<Badges
									label={statusVariant.label || "—"}
									color={statusVariant.badgeColor}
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

					{isDetailLoading ? (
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
									subtitle="Datos del proveedor, destino, remitente y observaciones de la orden de compra."
								/>

								<div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
									<div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
										<DetailField
											label="Proveedor"
											value={summary.supplierName || "—"}
											icon={<TruckIcon size={18} className={ICON_CLASS} aria-hidden />}
										/>

										<DetailField
											label="Destino"
											value={destinationLabel}
											icon={<LayersIcon size={18} className={ICON_CLASS} aria-hidden />}
										/>

										<DetailField
											label="Área del remitente"
											value={sentByArea || "—"}
											icon={<BuildingIcon size={18} className={ICON_CLASS} aria-hidden />}
										/>

										<DetailField
											label="Enviado por"
											value={sentByName || "—"}
											description={sentByEmail || undefined}
											avatar={
												sentByName
													? {
															label: sentByName,
															pictureUrl: sentByAvatar,
														}
													: undefined
											}
											icon={
												sentByName ? undefined : (
													<UserIcon size={18} className={ICON_CLASS} aria-hidden />
												)
											}
										/>

										{orderComments ? (
											<DetailField
												label="Comentarios"
												value={<span className="whitespace-pre-line">{orderComments}</span>}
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
												containerClass="col-span-full border-t border-slate-200/80 pt-3 dark:border-neutral-700"
											/>
										) : null}
									</div>
								</div>
							</div>

								{evaluation.totalProcessedQty <= 0 ? (
									<Alert
										type="error"
										title="Cantidad a procesar requerida"
										message="Debe procesar al menos un producto con cantidad mayor a cero para continuar."
									/>
								) : evaluation.isPartial ? (
									<Alert
										type="warning"
										title="Compra parcial detectada"
										message={`${evaluation.remainingProductCount} ${
											evaluation.remainingProductCount === 1
												? "producto tiene"
												: "productos tienen"
										} cantidad pendiente (${formatQuantity(
											evaluation.totalRemainingQty,
										)} unid.). Se actualizará esta orden y la requisición original con lo procesado, se generará automáticamente una nueva sub-requisición (${parentCode}-01) en estado Pendiente por el saldo restante${
											order?.requires_inventory_entry
												? " y se registrará la entrada de inventario pendiente de revisión."
												: " (sin generar entrada de inventario por ser administrativa)."
										}`}
									/>
								) : (
									<Alert
										type="info"
										title="Procesamiento total"
										message={
											order?.requires_inventory_entry
												? "Se procesará el 100% de la orden de compra y se generará automáticamente la entrada de inventario pendiente de revisión."
												: "Se procesará el 100% de la orden de compra administrativa (no genera entrada de inventario). Una vez procesada podrá generar el documento PDF."
										}
									/>
								)}

								{hasProducts ? (
									<section
										aria-label="Productos de la orden de compra"
										className="flex flex-col gap-2"
									>
										<div className="[&>div]:h-auto [&>div]:flex-none">
											<DataTable<EditableOrderProductRow>
												title="Productos"
												data={evaluation.rows}
												columns={columns}
												getRowKey={(row) => row.purchaseOrderItemId}
												maxHeight="none"
												toolbarEnd={
													<div className="flex items-center gap-2">
														<OrderProductsCount itemCount={evaluation.rows.length} />
														<Button
															type="button"
															size="small"
															label="Procesar todo"
															onClick={handleFillAll}
															disabled={isLoading}
															className="rounded-md! border! border-slate-300! bg-white! text-slate-700! hover:bg-slate-50! dark:border-neutral-600! dark:bg-neutral-800! dark:text-slate-200! dark:hover:bg-neutral-700!"
														/>
													</div>
												}
											/>
										</div>

										{products.hasMixedCurrency ? (
											<p className="m-0 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
												<InfoIcon
													size={14}
													className="mt-0.5 shrink-0"
													aria-hidden
												/>
												Los ítems tienen monedas distintas; cada precio se muestra con
												su moneda.
											</p>
										) : null}
									</section>
								) : (
									<ModalSection
										title="Productos"
										icon={<ClipboardCheck size={16} aria-hidden />}
									>
										<OrderProductsState
											variant="empty"
											message="Esta orden no tiene productos para procesar."
										/>
									</ModalSection>
								)}
						</Fragment>
					)}
				</div>
			</ScrollArea>

			<footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-700">
				<p className="m-0 text-xs text-slate-500 dark:text-slate-400">
					Total a procesar:{" "}
					<strong className="text-slate-700 dark:text-slate-200">
						{formatQuantity(evaluation.totalProcessedQty)} unid.
					</strong>{" "}
					· Monto estimado:{" "}
					<strong className="text-slate-700 dark:text-slate-200">
						{formatMoney(evaluation.totalAmount)}
					</strong>
				</p>

				<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
					<Button
						type="button"
						label="Cancelar"
						size="giant"
						onClick={handleClose}
						disabled={isLoading}
						className="w-full! rounded-md! border! border-slate-300! bg-white! text-slate-700! hover:bg-slate-50! sm:w-auto! dark:border-neutral-600! dark:bg-neutral-800! dark:text-slate-200! dark:hover:bg-neutral-700!"
					/>

					<Button
						type="button"
						label={
							evaluation.isPartial
								? "Procesar parcial"
								: "Procesar orden"
						}
						size="giant"
						onClick={handleSubmit}
						isLoading={isLoading}
						disabled={isConfirmDisabled}
						className="w-full! rounded-md! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
					/>
				</div>
			</footer>
		</Modal>
	);
};
