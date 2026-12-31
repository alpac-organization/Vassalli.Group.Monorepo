import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button, InputText, Modal, Pagination, Textarea } from "@alpac/design-system";
import {
	CheckCircle2,
	ChevronLeft,
	FileSearch,
	PackageSearch,
	Pencil,
	Plus,
	Trash2,
} from "lucide-react";

import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import { useEquipment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useEquipment";
import { useOperationalOrders } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useOperationalOrders";
import { useWarehouseAssignment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useAssignment";
import type { AvailableAssignmentConsignee } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-available-operational-orders-response";
import type { AvailableAssignmentOperationalOrder } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-available-operational-orders-response";
import type { AssignmentMerchandiseDetailsDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";
import type { CreateAssignmentMerchandiseBody } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/create-assignment";
import { MerchandiseEditForm } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-detail-modal/merchandise-edit-form";
import type { MerchandiseChanges } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-detail-modal/merchandise-edit-form";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";

interface CreateAssignmentModalProps {
	isOpen: boolean;
	onClose: () => void;
	onCreated: (data: { assignment_id: string; operational_order_id: string }) => void;
	onError?: (message: string) => void;
}

interface DraftMerchandiseItem {
	local_id: string;
	body: CreateAssignmentMerchandiseBody;
	display_item: AssignmentMerchandiseDetailsDto;
}

interface EditingDraftState {
	local_id: string;
	instance_key: string;
	item: AssignmentMerchandiseDetailsDto;
}

const ORDERS_PAGE_SIZE = 8;

type Step = "order" | "customer" | "merchandises";

const noop = () => {};

function createLocalId(): string {
	return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createBlankMerchandiseItem(localId: string): AssignmentMerchandiseDetailsDto {
	return {
		assignment_merchandise_id: localId,
		status: 0,
		merchandise_id: null,
		merchandise_presentation_id: null,
		merchandise_type: null,
		quantity: null,
		weight: null,
		package_count: null,
		merchandise_description: null,
		observations: null,
		has_outsourced_crew: false,
		has_outsourced_machinery: false,
		warehouse: null,
		equipment: null,
		collaborators: [],
		stock_placements: [],
		codes: [],
		additional_data_assignment_merchandise: null,
	};
}

function mapChangesToBody(
	changes: MerchandiseChanges,
	previous?: DraftMerchandiseItem,
): CreateAssignmentMerchandiseBody {
	return {
		merchandise_id: changes.merchandise_id ?? null,
		merchandise_presentation_id: changes.merchandise_presentation_id ?? null,
		merchandise_type: changes.merchandise_type ?? null,
		quantity: changes.quantity ?? null,
		weight: changes.weight ?? null,
		package_count: changes.package_count ?? null,
		merchandise_description: changes.merchandise_description ?? null,
		observations: changes.observations ?? null,
		warehouse_id: changes.warehouse_id ?? null,
		equipment_id: changes.equipment_id ?? null,
		collaborators:
			changes.collaborators !== undefined
				? changes.collaborators
						.filter((c) => !c.is_deleted)
						.map((c) => ({
							collaborator_id: c.collaborator_id,
							role: Number(c.role) || 1,
						}))
				: (previous?.body.collaborators ?? []),
		has_outsourced_crew: Boolean(changes.has_outsourced_crew),
		outsourced_crews: changes.has_outsourced_crew ? (changes.outsourced_crews ?? []) : [],
		has_outsourced_machinery: Boolean(changes.has_outsourced_machinery),
		outsourced_machineries: changes.has_outsourced_machinery
			? (changes.outsourced_machineries ?? [])
			: [],
	};
}

function buildDisplayItem(
	localId: string,
	body: CreateAssignmentMerchandiseBody,
	warehouseCode: string,
	previous?: DraftMerchandiseItem,
): AssignmentMerchandiseDetailsDto {
	return {
		assignment_merchandise_id: localId,
		status: "Pending",
		merchandise_id: body.merchandise_id ?? null,
		merchandise_name:
			previous?.display_item.merchandise_id != null &&
			previous.display_item.merchandise_id === body.merchandise_id
				? (previous.display_item.merchandise_name ?? null)
				: null,
		merchandise_presentation_id: body.merchandise_presentation_id ?? null,
		merchandise_description: body.merchandise_description ?? null,
		merchandise_type: body.merchandise_type ?? null,
		quantity: body.quantity ?? null,
		weight: body.weight ?? null,
		package_count: body.package_count ?? null,
		observations: body.observations ?? null,
		warehouse: body.warehouse_id
			? { warehouse_id: body.warehouse_id, code: warehouseCode, warehouse_type: 0 }
			: null,
		equipment: body.equipment_id
			? { equipment_id: body.equipment_id, equipment_type_id: "" }
			: null,
		has_outsourced_crew: Boolean(body.has_outsourced_crew),
		has_outsourced_machinery: Boolean(body.has_outsourced_machinery),
		collaborators: (body.collaborators ?? []).map((c) => ({
			assignment_collaborator_id: "",
			collaborator_id: c.collaborator_id,
			role: c.role,
			full_name:
				previous?.display_item.collaborators.find(
					(p) => p.collaborator_id === c.collaborator_id,
				)?.full_name ?? null,
		})),
		stock_placements: [],
		codes: [],
		additional_data_assignment_merchandise: JSON.stringify({
			outsourced_resource: [
				{
					outsourced_crews: body.outsourced_crews ?? [],
					outsourced_machineries: body.outsourced_machineries ?? [],
				},
			],
		}),
	};
}

function getConsigneeLabel(consignee: AvailableAssignmentConsignee): string {
	return consignee.customer_name || consignee.customer_cif || "Cliente sin nombre";
}

function getConsigneeSubLabel(consignee: AvailableAssignmentConsignee): string | null {
	return consignee.customer_name && consignee.customer_cif ? consignee.customer_cif : null;
}

export function CreateAssignmentModal({
	isOpen,
	onClose,
	onCreated,
	onError,
}: CreateAssignmentModalProps) {
	const { companyId, moduleCode } = useUserStore();
	const { getMappedError } = useMappedError();
	const { CreateAssignment } = useWarehouseAssignment();

	const [step, setStep] = useState<Step>("order");
	const [orderPage, setOrderPage] = useState(1);
	const [searchInput, setSearchInput] = useState("");
	const [appliedSearch, setAppliedSearch] = useState("");
	const [selectedOrder, setSelectedOrder] = useState<AvailableAssignmentOperationalOrder | null>(null);
	const [selectedConsigneeId, setSelectedConsigneeId] = useState<string | null>(null);
	const [observations, setObservations] = useState("");
	const [draftMerchandises, setDraftMerchandises] = useState<DraftMerchandiseItem[]>([]);
	const [editingDraft, setEditingDraft] = useState<EditingDraftState | null>(null);

	const { GetAvailableOperationalOrdersForAssignment } = useOperationalOrders({
		availableOrdersPayload: {
			company_id: companyId,
			module_code: moduleCode,
			page_number: orderPage,
			page_size: ORDERS_PAGE_SIZE,
			code: appliedSearch || undefined,
		},
	});

	const orders = GetAvailableOperationalOrdersForAssignment.data?.data ?? [];
	const ordersTotal = GetAvailableOperationalOrdersForAssignment.data?.total ?? 0;
	const ordersPageSize = GetAvailableOperationalOrdersForAssignment.data?.page_size ?? ORDERS_PAGE_SIZE;
	const ordersPageNumber = GetAvailableOperationalOrdersForAssignment.data?.page_number ?? orderPage;

	const consignees = (selectedOrder?.consignees ?? []).filter((c) => Boolean(c.customer_id));
	const effectiveSelectedConsigneeId =
		selectedConsigneeId ?? (consignees.length === 1 ? consignees[0].customer_id : null);
	const selectedConsignee =
		consignees.find((c) => c.customer_id === effectiveSelectedConsigneeId) ?? null;

	const { GetWarehouses } = useWarehouse({
		getWarehousesPayload:
			companyId && moduleCode && step === "merchandises"
				? { company_id: companyId, module_code: moduleCode }
				: undefined,
	});
	const warehouses = GetWarehouses.data?.data ?? [];

	const { GetEquipments } = useEquipment(
		companyId && moduleCode && step === "merchandises"
			? { company_id: companyId, module_code: moduleCode, page_number: 1, page_size: 100 }
			: null,
	);
	const equipments = GetEquipments.data?.data ?? [];

	const { data: catalogMerchandises = [] } = useQuery<
		{ merchandise_id: string; name?: string | null }[]
	>({
		queryKey: ["warehouse-merchandises", companyId, moduleCode],
		queryFn: () => warehouseHttpHandler.get(`/companies/${companyId}/modules/${moduleCode}/merchandises`),
		enabled: Boolean(isOpen && companyId && moduleCode && step === "merchandises"),
		staleTime: 300000,
	});

	const merchandiseNameById = useMemo(() => {
		const map = new Map<string, string>();
		for (const m of catalogMerchandises) {
			if (m.merchandise_id && m.name) map.set(m.merchandise_id, m.name);
		}
		return map;
	}, [catalogMerchandises]);

	const resetState = () => {
		setStep("order");
		setOrderPage(1);
		setSearchInput("");
		setAppliedSearch("");
		setSelectedOrder(null);
		setSelectedConsigneeId(null);
		setObservations("");
		setDraftMerchandises([]);
		setEditingDraft(null);
	};

	const handleClose = () => {
		if (CreateAssignment.isPending) return;
		resetState();
		onClose();
	};

	const handleSearch = () => {
		setOrderPage(1);
		setAppliedSearch(searchInput.trim());
	};

	const handleSelectOrder = (order: AvailableAssignmentOperationalOrder) => {
		setSelectedOrder(order);
		setSelectedConsigneeId(null);
		setDraftMerchandises([]);
		setEditingDraft(null);
		setStep("customer");
	};

	const handleBackToOrders = () => {
		if (CreateAssignment.isPending) return;
		setStep("order");
		setSelectedOrder(null);
		setSelectedConsigneeId(null);
		setDraftMerchandises([]);
		setEditingDraft(null);
	};

	const handleStartAddDraft = () => {
		const localId = createLocalId();
		setEditingDraft({
			local_id: localId,
			instance_key: createLocalId(),
			item: createBlankMerchandiseItem(localId),
		});
	};

	const handleStartEditDraft = (draft: DraftMerchandiseItem) => {
		setEditingDraft({
			local_id: draft.local_id,
			instance_key: createLocalId(),
			item: draft.display_item,
		});
	};

	const handleDraftSave = async (changes: MerchandiseChanges) => {
		if (!editingDraft) return;

		if (changes.is_deleted) {
			setDraftMerchandises((prev) =>
				prev.filter((d) => d.local_id !== editingDraft.local_id),
			);
			setEditingDraft(null);
			return;
		}

		const previous = draftMerchandises.find((d) => d.local_id === editingDraft.local_id);
		const body = mapChangesToBody(changes, previous);
		const warehouseCode = String(
			(warehouses as { warehouse_id: string; code?: string | null }[]).find(
				(w) => w.warehouse_id === body.warehouse_id,
			)?.code ?? "",
		);

		const displayItem = buildDisplayItem(
			editingDraft.local_id,
			body,
			warehouseCode,
			previous,
		);
		if (body.merchandise_id) {
			displayItem.merchandise_name =
				merchandiseNameById.get(body.merchandise_id) ?? displayItem.merchandise_name ?? null;
		}

		const nextDraft: DraftMerchandiseItem = {
			local_id: editingDraft.local_id,
			body,
			display_item: displayItem,
		};

		setDraftMerchandises((prev) => {
			const exists = prev.some((d) => d.local_id === nextDraft.local_id);
			return exists
				? prev.map((d) => (d.local_id === nextDraft.local_id ? nextDraft : d))
				: [...prev, nextDraft];
		});
		setEditingDraft(null);
	};

	const canContinueToMerchandises = Boolean(
		selectedOrder?.operation_order_id && effectiveSelectedConsigneeId,
	);
	const canCreate =
		canContinueToMerchandises &&
		!editingDraft &&
		!CreateAssignment.isPending;

	const handleCreate = async () => {
		if (!selectedOrder?.operation_order_id || !effectiveSelectedConsigneeId) return;
		try {
			const response = await CreateAssignment.mutateAsync({
				company_id: companyId,
				module_code: moduleCode,
				operational_order_id: selectedOrder.operation_order_id,
				customer_id: effectiveSelectedConsigneeId,
				observations: observations.trim() || null,
				merchandises: draftMerchandises.map((d) => d.body),
			});
			resetState();
			onCreated({
				assignment_id: response.assignment_id,
				operational_order_id: response.operational_order_id || selectedOrder.operation_order_id,
			});
		} catch (err: unknown) {
			const mapped = getMappedError(err as ApiErrorResponse);
			onError?.(mapped?.description || "Error al crear la asignación operativa");
		}
	};

	const orderLabel = (order: AvailableAssignmentOperationalOrder) =>
		order.po_code || order.reception_code || order.document_number || order.operation_order_id;

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleClose}
			title="Crear asignación operativa"
			variant="form"
			size="5xl"
		>
			<div className="space-y-4">
				{/* Paso: selección de orden */}
				{step === "order" && (
					<>
						<p className="text-sm text-slate-500 dark:text-slate-400">
							Selecciona la orden operativa para continuar.
						</p>

						<div className="flex flex-col gap-2 sm:flex-row sm:items-end">
							<div className="flex-1">
								<InputText
									id="assignment-create-order-search"
									label="Buscar orden"
									name="assignment-create-order-search"
									placeholder="Código PO"
									value={searchInput}
									onChange={(e) => setSearchInput(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter") {
											e.preventDefault();
											handleSearch();
										}
									}}
								/>
							</div>
							<Button
								type="button"
								className="w-full sm:w-auto justify-center rounded-md! bg-alpac-primary-500 text-white!"
								icon={<FileSearch className="h-4 w-4" />}
								onClick={handleSearch}
								disabled={GetAvailableOperationalOrdersForAssignment.isFetching}
								label="Buscar"
							/>
						</div>

						<div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
							<div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
								{GetAvailableOperationalOrdersForAssignment.isLoading && (
									<div className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">
										Cargando órdenes disponibles...
									</div>
								)}

								{GetAvailableOperationalOrdersForAssignment.isError && (
									<div className="p-6 text-sm text-red-600 dark:text-red-400 text-center">
										No se pudieron cargar las órdenes disponibles.
									</div>
								)}

								{!GetAvailableOperationalOrdersForAssignment.isLoading &&
									!GetAvailableOperationalOrdersForAssignment.isError &&
									orders.length === 0 && (
										<div className="p-8 flex flex-col items-center gap-2 text-center">
											<PackageSearch className="h-8 w-8 text-slate-300 dark:text-slate-600" />
											<p className="text-sm font-medium text-slate-600 dark:text-slate-300">
												No hay órdenes con clientes pendientes por asignar
											</p>
											<p className="text-xs text-slate-400 dark:text-slate-500">
												Prueba con otro criterio de búsqueda o limpia el filtro.
											</p>
										</div>
									)}

								{orders.map((order) => (
									<button
										key={order.operation_order_id}
										type="button"
										onClick={() => handleSelectOrder(order)}
										className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-between gap-3"
									>
										<div className="min-w-0">
											<p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
												{orderLabel(order)}
											</p>
											<p className="text-xs text-slate-500 dark:text-slate-400 truncate">
												{order.reception_code ? `Recepción: ${order.reception_code}` : "Sin recepción"}
												{order.document_number ? ` · Doc: ${order.document_number}` : ""}
											</p>
										</div>
										<span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
											{order.consignees.length} cliente(s) pendiente(s)
										</span>
									</button>
								))}
							</div>

							{ordersTotal > ordersPageSize && (
								<div className="border-t border-slate-200 dark:border-slate-700 p-2">
									<Pagination
										currentPage={ordersPageNumber}
										pageSize={ordersPageSize}
										totalRecords={ordersTotal}
										onPageChange={setOrderPage}
										disabled={GetAvailableOperationalOrdersForAssignment.isFetching}
									/>
								</div>
							)}
						</div>
					</>
				)}

				{/* Paso: selección de cliente/consignatario */}
				{step === "customer" && selectedOrder && (
					<>
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<p className="text-sm text-slate-500 dark:text-slate-400">Orden seleccionada</p>
								<p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
									{orderLabel(selectedOrder)}
									{selectedOrder.reception_code ? (
										<span className="font-normal text-slate-500 dark:text-slate-400">
											{" "}· Recepción {selectedOrder.reception_code}
										</span>
									) : null}
								</p>
							</div>
							<Button
								type="button"
								className="shrink-0 rounded-md! bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
								icon={<ChevronLeft className="h-4 w-4" />}
								onClick={handleBackToOrders}
								disabled={CreateAssignment.isPending}
								label="Cambiar orden"
							/>
						</div>

						<div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
							<div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
								<p className="text-sm font-medium text-slate-800 dark:text-slate-100">
									Selecciona el consignatario
								</p>
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Solo se muestran clientes sin asignación activa en esta orden.
								</p>
							</div>

							<div className="max-h-[320px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
								{consignees.length === 0 && (
									<div className="p-6 text-sm text-amber-700 dark:text-amber-300 text-center">
										Esta orden no tiene consignatarios disponibles para asignar.
									</div>
								)}

								{consignees.map((consignee) => {
									const isSelected = consignee.customer_id === effectiveSelectedConsigneeId;
									const sub = getConsigneeSubLabel(consignee);
									return (
										<button
											key={consignee.operational_order_consignee_id || consignee.customer_id}
											type="button"
											onClick={() => setSelectedConsigneeId(consignee.customer_id)}
											className={`w-full text-left px-4 py-3 transition-colors flex items-center justify-between gap-3 ${
												isSelected
													? "bg-alpac-primary-50 dark:bg-alpac-primary-500/10"
													: "hover:bg-slate-50 dark:hover:bg-slate-800/60"
											}`}
										>
											<div className="min-w-0">
												<p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
													{getConsigneeLabel(consignee)}
												</p>
												{sub && (
													<p className="text-xs text-slate-500 dark:text-slate-400 truncate">{sub}</p>
												)}
											</div>
											{isSelected && (
												<CheckCircle2 className="h-5 w-5 text-alpac-primary-600 dark:text-alpac-primary-400 shrink-0" />
											)}
										</button>
									);
								})}
							</div>
						</div>

						{selectedConsignee && consignees.length > 1 && (
							<p className="text-xs text-slate-500 dark:text-slate-400">
								Consignatario seleccionado:{" "}
								<span className="font-medium text-slate-700 dark:text-slate-200">
									{getConsigneeLabel(selectedConsignee)}
								</span>
							</p>
						)}

						<div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
							<Button
								type="button"
								className="justify-center rounded-md! bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
								onClick={handleClose}
								disabled={CreateAssignment.isPending}
								label="Cancelar"
							/>
							<Button
								type="button"
								className="justify-center rounded-md! bg-alpac-primary-500 text-white!"
								onClick={() => setStep("merchandises")}
								disabled={!canContinueToMerchandises}
								label="Continuar"
							/>
						</div>
					</>
				)}

				{/* Paso: mercaderías de la nueva asignación (reutiliza el formulario del PATCH) */}
				{step === "merchandises" && selectedOrder && (
					<>
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0 space-y-1">
								<p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
									{orderLabel(selectedOrder)}
									{selectedOrder.reception_code ? (
										<span className="font-normal text-slate-500 dark:text-slate-400">
											{" "}· Recepción {selectedOrder.reception_code}
										</span>
									) : null}
								</p>
								<p className="text-xs text-slate-500 dark:text-slate-400 truncate">
									Cliente:{" "}
									<span className="font-medium text-slate-700 dark:text-slate-200">
										{selectedConsignee ? getConsigneeLabel(selectedConsignee) : "—"}
									</span>
								</p>
							</div>
							<Button
								type="button"
								className="shrink-0 rounded-md! bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
								icon={<ChevronLeft className="h-4 w-4" />}
								onClick={() => {
									if (CreateAssignment.isPending) return;
									setEditingDraft(null);
									setStep("customer");
								}}
								disabled={CreateAssignment.isPending}
								label="Cambiar cliente"
							/>
						</div>

						{editingDraft ? (
							<div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
								<p className="text-sm font-medium text-slate-800 dark:text-slate-100">
									{draftMerchandises.some((d) => d.local_id === editingDraft.local_id)
										? "Editar mercadería a agregar"
										: "Agregar mercadería"}
								</p>
								<MerchandiseEditForm
									key={editingDraft.instance_key}
									item={editingDraft.item}
									warehouses={warehouses}
									equipments={equipments}
									otherMerchandises={draftMerchandises.map((d) => d.display_item)}
									canCreateCatalogItems
									isSaving={false}
									onDirtyChange={noop}
									onCancel={() => setEditingDraft(null)}
									onSave={handleDraftSave}
								/>
							</div>
						) : (
							<>
								<div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
									<div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
										<div>
											<p className="text-sm font-medium text-slate-800 dark:text-slate-100">
												Mercaderías de la asignación
											</p>
											<p className="text-xs text-slate-500 dark:text-slate-400">
												Se creará 1 sola asignación para este cliente con{" "}
												{draftMerchandises.length > 0
													? `${draftMerchandises.length} ${draftMerchandises.length === 1 ? "mercadería" : "mercaderías"}`
													: "las mercaderías que agregues"}
												. Puedes agregar varias al mismo cliente.
											</p>
										</div>
										<Button
											type="button"
											className="shrink-0 justify-center rounded-md! bg-alpac-primary-500 text-white!"
											icon={<Plus className="h-4 w-4" />}
											onClick={handleStartAddDraft}
											label={draftMerchandises.length === 0 ? "Agregar mercadería" : "Agregar otra mercadería"}
										/>
									</div>

									{draftMerchandises.length === 0 ? (
										<div className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">
											No agregaste mercaderías todavía.
										</div>
									) : (
										<ul className="max-h-[260px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
											{draftMerchandises.map((draft, index) => {
												const body = draft.body;
												const name =
													(body.merchandise_id && merchandiseNameById.get(body.merchandise_id)) ||
													body.merchandise_description ||
													`Mercadería ${index + 1}`;
												const warehouseLabel =
													(warehouses as { warehouse_id: string; code?: string | null }[]).find(
														(w) => w.warehouse_id === body.warehouse_id,
													)?.code || null;
												const parts = [
													body.quantity != null ? `Cant: ${body.quantity}` : null,
													body.weight != null ? `Peso: ${body.weight} kg` : null,
													body.package_count != null ? `Bultos: ${body.package_count}` : null,
													warehouseLabel ? `Bodega: ${warehouseLabel}` : null,
												].filter(Boolean);

												return (
													<li
														key={draft.local_id}
														className="px-4 py-3 flex items-center justify-between gap-3"
													>
														<div className="min-w-0">
															<p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
																{name}
															</p>
															<p className="text-xs text-slate-500 dark:text-slate-400 truncate">
																{parts.length > 0 ? parts.join(" · ") : "Sin cantidades definidas"}
															</p>
														</div>
														<div className="flex shrink-0 items-center gap-2">
															<Button
																type="button"
																size="small"
																className="rounded-md!"
																icon={<Pencil className="h-4 w-4" />}
																tooltip="Editar mercadería"
																ariaLabel={`Editar mercadería ${index + 1}`}
																onClick={() => handleStartEditDraft(draft)}
															/>
															<Button
																type="button"
																size="small"
																className="rounded-md! bg-red-500 text-white!"
																icon={<Trash2 className="h-4 w-4" />}
																tooltip="Quitar mercadería"
																ariaLabel={`Quitar mercadería ${index + 1}`}
																onClick={() =>
																	setDraftMerchandises((prev) =>
																		prev.filter((d) => d.local_id !== draft.local_id),
																	)
																}
															/>
														</div>
													</li>
												);
											})}
										</ul>
									)}
								</div>

								<Textarea
									label="Observaciones de la asignación (opcional)"
									value={observations}
									onChange={(e) => setObservations(e.target.value)}
								/>
							</>
						)}

						<div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
							<Button
								type="button"
								className="justify-center rounded-md! bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
								onClick={handleClose}
								disabled={CreateAssignment.isPending}
								label="Cancelar"
							/>
							<Button
								type="button"
								className="justify-center rounded-md! bg-alpac-primary-500 text-white!"
								onClick={() => void handleCreate()}
								disabled={!canCreate}
								isLoading={CreateAssignment.isPending}
								label="Crear asignación"
							/>
						</div>
					</>
				)}
			</div>
		</Modal>
	);
}
