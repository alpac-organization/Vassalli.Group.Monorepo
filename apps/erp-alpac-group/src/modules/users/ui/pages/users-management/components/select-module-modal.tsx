import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Badges,
  Button,
  Checkbox,
  DataTable,
  InputText,
  Modal,
  Pagination,
  RadioButton,
  ScrollArea,
  type TableColumn,
} from "@alpac/design-system";
import { FilterX, Search, X } from "lucide-react";
import type { UserCatalogModuleItem } from "@app/modules/users/domain/api-contract/users.types";
import { USER_BADGE_COLORS } from "@app/modules/users/ui/utils/user-status.variants";
import {
  SHARED_INPUT_CLASS_NAME as inputClassName,
  SHARED_LABEL_CLASS_NAME as labelClassName,
  SHARED_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  SHARED_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";

const PAGE_SIZE = 8;
const EMPTY_CODES: string[] = [];

export interface SelectModuleModalProps {
  isOpen: boolean;
  modules: UserCatalogModuleItem[];
  isLoading?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  selectionType?: "single" | "multiple";
  selectedCodes?: string[];
  excludeModuleCodes?: string[];
  onClose: () => void;
  onSelect: (selected: UserCatalogModuleItem[]) => void;
}

export function SelectModuleModal({
  isOpen,
  modules,
  isLoading = false,
  title = "Seleccionar módulo",
  description,
  confirmLabel = "Confirmar selección",
  selectionType = "single",
  selectedCodes = EMPTY_CODES,
  excludeModuleCodes = EMPTY_CODES,
  onClose,
  onSelect,
}: SelectModuleModalProps) {
  const [pageNumber, setPageNumber] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [draftSelectedCodes, setDraftSelectedCodes] =
    useState<string[]>(selectedCodes);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!justOpened) return;
    setPageNumber(1);
    setSearchTerm("");
    setDraftSelectedCodes(selectedCodes);
  }, [isOpen, selectedCodes]);

  const excludeSet = useMemo(
    () => new Set(excludeModuleCodes),
    [excludeModuleCodes],
  );
  const selectedCodeSet = useMemo(
    () => new Set(draftSelectedCodes),
    [draftSelectedCodes],
  );

  const filteredModules = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return modules.filter((mod) => {
      if (excludeSet.has(mod.code)) return false;
      if (!term) return true;
      return (
        mod.name.toLowerCase().includes(term) ||
        mod.code.toLowerCase().includes(term)
      );
    });
  }, [modules, excludeSet, searchTerm]);

  const visibleModules = useMemo(() => {
    const startIndex = (pageNumber - 1) * PAGE_SIZE;
    return filteredModules.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredModules, pageNumber]);

  const handleSelectSingle = useCallback((mod: UserCatalogModuleItem) => {
    setDraftSelectedCodes([mod.code]);
  }, []);

  const handleToggleMultiple = useCallback((mod: UserCatalogModuleItem) => {
    setDraftSelectedCodes((prev) =>
      prev.includes(mod.code)
        ? prev.filter((code) => code !== mod.code)
        : [...prev, mod.code],
    );
  }, []);

  const handleRowClick = useCallback(
    (mod: UserCatalogModuleItem) => {
      if (selectionType === "single") {
        handleSelectSingle(mod);
      } else {
        handleToggleMultiple(mod);
      }
    },
    [selectionType, handleSelectSingle, handleToggleMultiple],
  );

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setPageNumber(1);
  }, []);

  const handleClearSelection = useCallback(() => {
    setDraftSelectedCodes([]);
  }, []);

  const selectedCount = draftSelectedCodes.length;
  const isConfirmDisabled = selectedCount === 0;

  const handleConfirm = useCallback(() => {
    if (isConfirmDisabled) return;
    const selectedSet = new Set(draftSelectedCodes);
    const chosen = modules.filter((mod) => selectedSet.has(mod.code));
    onSelect(chosen);
    onClose();
  }, [isConfirmDisabled, draftSelectedCodes, modules, onSelect, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        handleConfirm();
      }
      if (event.ctrlKey && event.key.toLowerCase() === "c") {
        const selection = window.getSelection()?.toString();
        if (selection) return;
        event.preventDefault();
        handleClearFilters();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleConfirm, handleClearFilters]);

  const columns = useMemo<TableColumn<UserCatalogModuleItem>[]>(
    () => [
      {
        key: "select",
        label: "",
        render: (mod) => {
          const isSelected = selectedCodeSet.has(mod.code);
          if (selectionType === "single") {
            return (
              <div onClick={(e) => e.stopPropagation()}>
                <RadioButton
                  name="select-module-radio"
                  checked={isSelected}
                  onChange={() => handleSelectSingle(mod)}
                />
              </div>
            );
          }

          return (
            <div onClick={(e) => e.stopPropagation()}>
              <Checkbox
                name={`select-module-${mod.code}`}
                checked={isSelected}
                onChange={() => handleToggleMultiple(mod)}
              />
            </div>
          );
        },
      },
      {
        key: "code",
        label: "Código",
        render: (mod) => (
          <Badges label={mod.code} color={USER_BADGE_COLORS.neutral} />
        ),
      },
      {
        key: "name",
        label: "Nombre del módulo",
        render: (mod) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {mod.name}
          </span>
        ),
      },
    ],
    [selectionType, selectedCodeSet, handleSelectSingle, handleToggleMultiple],
  );

  return (
    <Modal
      title={title}
      description={
        description ??
        (selectionType === "multiple"
          ? "Busca y selecciona uno o varios módulos disponibles."
          : "Busca y selecciona un módulo disponible para asignar al usuario.")
      }
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
        <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <InputText
            label="Buscar módulo"
            placeholder="Nombre o código del módulo..."
            icon={<Search size={16} />}
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setPageNumber(1);
            }}
            labelClassName={labelClassName}
            className={inputClassName}
          />

          <Button
            type="button"
            size="medium"
            icon={<FilterX size={15} />}
            label="Limpiar (Ctrl+C)"
            onClick={handleClearFilters}
            className={`${secondaryButtonClassName} h-12! w-full! sm:w-auto!`}
          />
        </div>

        <ScrollArea contentClassName="pb-2">
          <DataTable
            isLoading={isLoading}
            loadingTitle="Cargando módulos..."
            title="Módulos disponibles"
            data={visibleModules}
            columns={columns}
            enableRowHover
            enableSelectBorder={selectionType === "single"}
            selectedRowKey={
              selectionType === "single" ? (draftSelectedCodes[0] ?? null) : null
            }
            getRowKey={(row) => row.code}
            onRowClick={handleRowClick}
            toolbarEnd={
              selectedCount > 0 ? (
                <div className="flex items-center gap-2">
                  <Badges
                    color={USER_BADGE_COLORS.info}
                    label={`${selectedCount} ${selectedCount === 1 ? "seleccionado" : "seleccionados"}`}
                  />
                  <Button
                    type="button"
                    size="small"
                    icon={<X size={14} />}
                    label="Quitar"
                    onClick={handleClearSelection}
                    className="rounded-md! bg-rose-500! text-xs! text-white! hover:bg-rose-600!"
                  />
                </div>
              ) : null
            }
            pagination={
              <Pagination
                currentPage={pageNumber}
                pageSize={PAGE_SIZE}
                totalRecords={filteredModules.length}
                onPageChange={setPageNumber}
              />
            }
          />
        </ScrollArea>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end sm:gap-4 dark:border-slate-700">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={onClose}
            className={`${secondaryButtonClassName} w-full! sm:w-auto!`}
          />
          <Button
            type="button"
            size="giant"
            label={
              selectedCount > 0
                ? `${confirmLabel} (${selectedCount}) · Ctrl+Enter`
                : `${confirmLabel} · Ctrl+Enter`
            }
            disabled={isConfirmDisabled}
            onClick={handleConfirm}
            className={`${primaryButtonClassName} w-full! sm:w-auto!`}
          />
        </div>
      </div>
    </Modal>
  );
}
