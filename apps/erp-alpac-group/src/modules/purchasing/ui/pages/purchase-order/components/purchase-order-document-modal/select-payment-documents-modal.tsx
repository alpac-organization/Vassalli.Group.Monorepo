import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Button,
	Checkbox,
	InputText,
	Modal,
	ScrollArea,
	SectionHeader,
} from "@alpac/design-system";
import { DEFAULT_PAYMENT_REQUEST_CHECKLIST } from "@app/modules/purchasing/ui/pages/purchase-order/components/reports/payment-request-pdf/payment-request-pdf.checklist";

type SelectPaymentDocumentsModalProps = {
	isOpen: boolean;
	selectedIds: ReadonlySet<string>;
	onClose: () => void;
	onConfirm: (nextIds: Set<string>) => void;
};

const ALL_DOCUMENT_IDS = DEFAULT_PAYMENT_REQUEST_CHECKLIST.flatMap((section) =>
	section.items.map((item) => item.id),
);

const labelClassName = "text-black! dark:text-white!";
const inputClassName =
	"w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-black! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

export const SelectPaymentDocumentsModal = ({
	isOpen,
	selectedIds,
	onClose,
	onConfirm,
}: SelectPaymentDocumentsModalProps) => {
	const [draftIds, setDraftIds] = useState<Set<string>>(() => new Set());
	const [searchTerm, setSearchTerm] = useState("");
	const wasOpenRef = useRef(false);

	useEffect(() => {
		if (isOpen && !wasOpenRef.current) {
			setDraftIds(new Set(selectedIds));
			setSearchTerm("");
		}
		wasOpenRef.current = isOpen;
	}, [isOpen, selectedIds]);

	const filteredSections = useMemo(() => {
		const term = searchTerm.trim().toLowerCase();
		if (!term) return DEFAULT_PAYMENT_REQUEST_CHECKLIST;

		return DEFAULT_PAYMENT_REQUEST_CHECKLIST.map((section) => ({
			...section,
			items: section.items.filter(
				(item) =>
					item.description.toLowerCase().includes(term) ||
					section.title.toLowerCase().includes(term),
			),
		})).filter((section) => section.items.length > 0);
	}, [searchTerm]);

	const handleToggle = useCallback((itemId: string) => {
		setDraftIds((prev) => {
			const next = new Set(prev);
			if (next.has(itemId)) {
				next.delete(itemId);
			} else {
				next.add(itemId);
			}
			return next;
		});
	}, []);

	const handleSelectAll = useCallback(() => {
		setDraftIds(new Set(ALL_DOCUMENT_IDS));
	}, []);

	const handleClear = useCallback(() => {
		if (searchTerm.trim()) {
			setSearchTerm("");
			return;
		}
		setDraftIds(new Set());
	}, [searchTerm]);

	const handleConfirm = useCallback(() => {
		onConfirm(new Set(draftIds));
		onClose();
	}, [draftIds, onClose, onConfirm]);

	useEffect(() => {
		if (!isOpen) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.altKey || event.shiftKey) return;
			if (!event.ctrlKey && !event.metaKey) return;

			if (event.key === "Enter") {
				event.preventDefault();
				handleConfirm();
				return;
			}

			if (event.key.toLowerCase() === "c") {
				const activeElement = document.activeElement;
				const hasInputSelection =
					(activeElement instanceof HTMLInputElement ||
						activeElement instanceof HTMLTextAreaElement) &&
					activeElement.selectionStart !== null &&
					activeElement.selectionEnd !== null &&
					activeElement.selectionStart !== activeElement.selectionEnd;
				const hasWindowSelection = Boolean(window.getSelection()?.toString());
				if (hasInputSelection || hasWindowSelection) return;

				event.preventDefault();
				handleClear();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, handleConfirm, handleClear]);

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			variant="default"
			size="3xl"
			panelClassName="flex h-[min(calc(100dvh-2rem),46rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
			contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
		>
			<div className="shrink-0 pr-10 pb-3">
				<SectionHeader
					title="Documentos a marcar en la solicitud"
					subtitle="Seleccione los ítems que deben aparecer marcados en el documento."
				/>
			</div>

			<div className="shrink-0 flex flex-col gap-3 pb-3 sm:flex-row sm:items-end">
				<div className="flex-1 min-w-0">
					<InputText
						label="Buscar documento"
						placeholder="Filtrar por descripción o sección..."
						value={searchTerm}
						onChange={(event) => setSearchTerm(event.target.value)}
						className={inputClassName}
						labelClassName={labelClassName}
					/>
				</div>

				<div className="flex items-center gap-2 shrink-0">
					<Button
						type="button"
						size="giant"
						label="Seleccionar todos"
						onClick={handleSelectAll}
						disabled={draftIds.size === ALL_DOCUMENT_IDS.length}
						className="h-[44px]! rounded-md! border! border-slate-300! bg-white! px-4! text-[14px]! text-slate-700! hover:bg-slate-50! dark:border-neutral-600! dark:bg-neutral-800! dark:text-slate-200! dark:hover:bg-neutral-700!"
					/>
					<Button
						type="button"
						size="giant"
						label="Limpiar · Ctrl+C"
						onClick={handleClear}
						disabled={!searchTerm.trim() && draftIds.size === 0}
						className="h-[44px]! rounded-md! bg-slate-500! px-4! text-[14px]! text-white! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!"
					/>
				</div>
			</div>

			<ScrollArea contentClassName="pb-4">
				{filteredSections.length === 0 ? (
					<div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-neutral-700 dark:text-slate-400">
						No se encontraron documentos que coincidan con la búsqueda.
					</div>
				) : (
					<div className="flex flex-col gap-4">
						{filteredSections.map((section) => (
							<div
								key={section.title}
								className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600"
							>
								<p className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
									{section.title}
								</p>
								<div className="flex flex-col gap-2.5">
									{section.items.map((item) => (
										<Checkbox
											key={item.id}
											label={item.description}
											checked={draftIds.has(item.id)}
											onChange={() => handleToggle(item.id)}
											labelClassName="text-[13px]! leading-snug! text-slate-700! dark:text-slate-200!"
											className="items-start!"
										/>
									))}
								</div>
							</div>
						))}
					</div>
				)}
			</ScrollArea>

			<footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
				<Button
					type="button"
					size="giant"
					label="Cancelar"
					onClick={onClose}
					className="h-11! w-full! rounded-md! bg-slate-500! px-6! text-[15px]! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
				/>
				<Button
					type="button"
					size="giant"
					label={`Aceptar (${draftIds.size}) · Ctrl+Enter`}
					onClick={handleConfirm}
					className="h-11! w-full! rounded-md! bg-alpac-primary-500! px-6! text-[15px]! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
				/>
			</footer>
		</Modal>
	);
};
