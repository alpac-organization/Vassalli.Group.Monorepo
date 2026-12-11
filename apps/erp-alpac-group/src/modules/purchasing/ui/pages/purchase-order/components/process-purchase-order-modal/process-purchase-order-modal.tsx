import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ClipboardCheck, InfoIcon } from "lucide-react";
import {
	Alert,
	Badges,
	Button,
	DataTable,
	Modal,
	type TableColumn,
} from "@alpac/design-system";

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
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);
	const [canScrollDown, setCanScrollDown] = useState(false);

	const updateScrollIndicator = useCallback(() => {
		const el = scrollContainerRef.current;
		if (!el) {
			setCanScrollDown(false);
			return;
		}
		const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
		setCanScrollDown(remaining > 8);
	}, []);

	const handleScrollDownClick = () => {
		const el = scrollContainerRef.current;
		if (!el) return;
		el.scrollBy({ top: 240, behavior: "smooth" });
	};

	const {
		detail,
		items,
		products,
		documentBadges,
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

	useEffect(() => {
		if (!isOpen) return;
		const frame = window.requestAnimationFrame(updateScrollIndicator);
		const el = scrollContainerRef.current;
		if (!el || typeof ResizeObserver === "undefined") {
			return () => window.cancelAnimationFrame(frame);
		}
		const observer = new ResizeObserver(updateScrollIndicator);
		observer.observe(el);
		return () => {
			window.cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, [isOpen, products.rows.length, isDetailLoading, updateScrollIndicator]);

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
		Object.values(PurchaseRequestDestinationEnum).find(
			(d) => d.textValue === order?.purchase_request?.destination,
		)?.label ??
		order?.purchase_request?.destination ??
		"—";
	const requestDateLabel = order?.purchase_request?.request_date
		? formatDateToSpanishWords(order.purchase_request.request_date)
		: "—";
	const revisionDateLabel = order?.purchase_request?.revision_date
		? formatDateToSpanishWords(order.purchase_request.revision_date)
		: "—";
	const sentByName =
		summary.sentBy?.fullname?.trim() ||
		order?.sent_by_user_information?.fullname?.trim() ||
		"—";
	const sentByArea = summary.senderWorkArea?.trim();
	const sentToReviewLabel = summary.sentToReviewAt
		? formatDateToSpanishWords(summary.sentToReviewAt)
		: "—";
	const orderComments = detail?.comments?.trim() || order?.comments?.trim();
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
					<span className="block min-w-[12rem] max-w-[22rem] whitespace-normal [overflow-wrap:anywhere] text-sm font-medium text-slate-800 dark:text-slate-100">
						{row.productName}
					</span>
				),
			},
			{
				key: "unitMeasureLabel",
				label: "Unidad de medida",
				render: (row) => (
					<span className="flex w-full justify-center whitespace-nowrap text-sm text-slate-700 dark:text-slate-200">
						{row.unitMeasureLabel}
					</span>
				),
			},
			{
				key: "requestedQty",
				label: "Solicitado",
				render: (row) => (
					<span className="flex w-full justify-center text-sm tabular-nums text-slate-700 dark:text-slate-200">
						{formatQuantity(row.requestedQty)}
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
						className="inline-flex flex-col gap-0.5 whitespace-nowrap"
						title={row.costCenter?.description ?? undefined}
					>
						<Badges
							label={row.costCenterLabel}
							color="bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800"
							className="text-[12px]! px-2.5! py-1! font-semibold! tracking-wide"
						/>
						{row.costCenter?.code ? (
							<span className="text-[11px] text-slate-500 dark:text-slate-400">
								Código: {row.costCenter.code}
							</span>
						) : null}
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
			title="Procesar orden de compra"
			description="Defina las cantidades a procesar en esta orden de compra (total o parcial)."
			panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-5"
			contentClassName="flex min-h-0 flex-1 flex-col"
		>
			<div
				className="flex min-h-0 flex-1 flex-col gap-3.5"
				aria-busy={isLoading || isDetailLoading}
			>
				<header className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-neutral-700 dark:bg-[#303846]">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex min-w-0 items-center gap-3">
							<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-alpac-primary-50 text-alpac-primary-600 ring-1 ring-alpac-primary-100 dark:bg-alpac-primary-500/15 dark:text-alpac-primary-300 dark:ring-alpac-primary-500/30">
								<ClipboardCheck size={18} aria-hidden />
							</span>

							<div className="min-w-0">
								<div className="flex flex-wrap items-center gap-2">
									<h3 className="m-0! mt-0! text-sm font-semibold leading-tight text-slate-900 dark:text-white">
										{summary.supplierName}
									</h3>
									<Badges
										label={statusVariant.label || "—"}
										color={statusVariant.badgeColor}
										className="text-xs! px-2.5! py-0.5! font-semibold!"
									/>
									<Badges
										label={`Prioridad: ${priorityBadge.label}`}
										color={priorityBadge.color}
										className="text-xs! px-2.5! py-0.5! font-semibold!"
									/>
								</div>
								<p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-300">
									Enviado por <strong className="font-medium text-slate-700 dark:text-slate-200">{sentByName}</strong>
									{sentByArea ? ` (${sentByArea})` : ""} · {sentToReviewLabel}
								</p>
							</div>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							{documentBadges.map((badge) => (
								<div
									key={badge.label}
									className="inline-flex items-center gap-1.5"
								>
									<span className="text-xs font-medium text-slate-500 dark:text-slate-400">
										{badge.label}:
									</span>
									<Badges
										label={badge.value}
										color={badge.color}
										className="text-xs! px-2.5! py-1! font-semibold! tracking-wide"
									/>
								</div>
							))}
						</div>
					</div>
				</header>

				<div className="relative flex min-h-0 flex-1 flex-col">
					<div
						ref={scrollContainerRef}
						onScroll={updateScrollIndicator}
						className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto overflow-x-hidden overscroll-contain scrollbar-dashboard pr-1"
					>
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
								<section className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-neutral-700 dark:bg-[#272b34]">
									<div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4">
										<div className="flex flex-col gap-0.5">
											<span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
												Tipo de solicitud
											</span>
											<div>
												<Badges
													label={
														requestTypeVariant.label || requestTypeKey || "—"
													}
													color={requestTypeVariant.badgeColor}
													className="text-xs! px-2! py-0.5! font-semibold!"
												/>
											</div>
										</div>

										<div className="flex flex-col gap-0.5">
											<span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
												Destino
											</span>
											<span className="text-xs font-medium text-slate-800 dark:text-slate-100">
												{destinationLabel}
											</span>
										</div>

										<div className="flex flex-col gap-0.5">
											<span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
												Fecha de solicitud
											</span>
											<span className="text-xs font-medium text-slate-800 dark:text-slate-100">
												{requestDateLabel}
											</span>
										</div>

										<div className="flex flex-col gap-0.5">
											<span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
												Fecha de revisión
											</span>
											<span className="text-xs font-medium text-slate-800 dark:text-slate-100">
												{revisionDateLabel}
											</span>
										</div>
									</div>

									{orderComments ? (
										<div className="mt-2.5 border-t border-slate-200 pt-2 dark:border-neutral-700">
											<span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
												Comentarios:{" "}
											</span>
											<span className="text-xs text-slate-700 dark:text-slate-200">
												{orderComments}
											</span>
										</div>
									) : null}
								</section>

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
										)} unid.). Se actualizará esta orden y la requisición original con lo procesado, y se generará automáticamente una nueva sub-requisición (${parentCode}-01) en estado Pendiente por el saldo restante.`}
									/>
								) : (
									<Alert
										type="info"
										title="Procesamiento total"
										message="Se procesará el 100% de la orden de compra. Una vez procesada podrá generar el documento PDF y proceder con la entrada de inventario."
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

					{canScrollDown ? (
						<button
							type="button"
							onClick={handleScrollDownClick}
							aria-label="Desplazar hacia abajo para ver más contenido"
							className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-slate-300/80 bg-white/95 px-3 py-1 text-xs font-medium text-slate-700 shadow-md backdrop-blur-xs transition hover:bg-slate-50 dark:border-neutral-600 dark:bg-[#272b34]/95 dark:text-slate-200 dark:hover:bg-[#303846]"
						>
							<ChevronDown size={15} className="animate-bounce" aria-hidden />
							<span>Más contenido</span>
						</button>
					) : null}
				</div>

				<footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-700">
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
			</div>
		</Modal>
	);
};
