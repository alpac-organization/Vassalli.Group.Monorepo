import { useState } from "react";
import { Button, Checkbox, Modal } from "@alpac/design-system";
import { AlertTriangle, FileSpreadsheet, FileText } from "lucide-react";
import type {
  ChristmasBonusFilterItem,
  ChristmasBonusReportFormat,
  ChristmasBonusReportOption,
  ChristmasBonusReportSelection,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-reports.types";

type ChristmasBonusReportsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  options: ChristmasBonusReportOption[];
  onConfirm: (selection: ChristmasBonusReportSelection) => Promise<void>;
};

const FORMAT_LABELS: Record<ChristmasBonusReportFormat, string> = {
  pdf: "PDF",
  excel: "Excel",
};

const formatItems = (items: ChristmasBonusFilterItem[]) =>
  items.map((item) => `${item.label}: ${item.value}`).join("  |  ");

export function ChristmasBonusReportsModal({
  isOpen,
  onClose,
  options,
  onConfirm,
}: ChristmasBonusReportsModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formats, setFormats] = useState<ChristmasBonusReportFormat[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selected = options.find((option) => option.id === selectedId) ?? null;
  const activeFormats = formats.filter((format) =>
    selected?.formats.includes(format),
  );
  const canConfirm =
    selected !== null && activeFormats.length > 0 && !isSubmitting;

  const reset = () => {
    setSelectedId(null);
    setFormats([]);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    reset();
    onClose();
  };

  const handleSelect = (option: ChristmasBonusReportOption) => {
    setSelectedId(option.id);
    setFormats(
      option.formats.length === 1
        ? [...option.formats]
        : formats.filter((format) => option.formats.includes(format)),
    );
  };

  const toggleFormat = (format: ChristmasBonusReportFormat, checked: boolean) => {
    setFormats((current) =>
      checked
        ? [...current.filter((item) => item !== format), format]
        : current.filter((item) => item !== format),
    );
  };

  const handleConfirm = async () => {
    if (!selected || !canConfirm) return;

    setIsSubmitting(true);
    try {
      await onConfirm({ reportId: selected.id, formats: activeFormats });
    } finally {
      setIsSubmitting(false);
      reset();
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      variant="default"
      size="md"
      title="Generar reportes"
      description="Seleccione el reporte que desea generar y el formato de salida."
      panelClassName="dark:border dark:border-neutral-700"
    >
      <div className="mt-4 flex flex-col gap-4">
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Reporte">
          {options.map((option) => {
            const isSelected = option.id === selectedId;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isSubmitting}
                onClick={() => handleSelect(option)}
                className={`flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? "border-alpac-primary-500 bg-alpac-primary-500/10 dark:border-alpac-primary-700 dark:bg-alpac-primary-700/20"
                    : "border-slate-300 hover:border-alpac-primary-500 dark:border-neutral-700"
                }`}
              >
                <span className="text-sm font-semibold text-slate-800 dark:text-white">
                  {option.label}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {option.description}
                </span>
                <span className="mt-1 flex gap-2">
                  {option.formats.map((format) => (
                    <span
                      key={format}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-neutral-800 dark:text-slate-300"
                    >
                      {format === "pdf" ? (
                        <FileText size={12} />
                      ) : (
                        <FileSpreadsheet size={12} />
                      )}
                      {FORMAT_LABELS[format]}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        {selected && (
          <>
            {selected.extra}

            <div className="flex flex-col gap-3">
              {selected.formats.length > 1 ? (
                selected.formats.map((format) => (
                  <Checkbox
                    key={format}
                    label={`Generar ${FORMAT_LABELS[format]}`}
                    checked={formats.includes(format)}
                    onChange={(event) =>
                      toggleFormat(format, event.target.checked)
                    }
                    disabled={isSubmitting}
                  />
                ))
              ) : (
                <p className="m-0 text-sm text-slate-600 dark:text-slate-300">
                  Este reporte se genera únicamente en{" "}
                  {FORMAT_LABELS[selected.formats[0]]}.
                </p>
              )}

              {activeFormats.length === 0 && (
                <div className="flex items-center gap-3 rounded-lg border-2 border-red-900 p-3 text-[#7C0123] dark:border-red-400/98 dark:text-[#e15b82]">
                  <AlertTriangle size={18} />
                  <p className="m-0! text-sm text-gray-300 dark:text-slate-400">
                    Seleccione al menos un formato.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1 rounded-lg border border-slate-300 p-3 text-xs dark:border-neutral-700">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Filtros aplicados
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {selected.appliedFilters.length > 0
                  ? formatItems(selected.appliedFilters)
                  : "Sin filtros: se incluyen todos los registros."}
              </span>
              {selected.ignoredFilters.length > 0 && (
                <span className="text-slate-500 dark:text-slate-400">
                  No aplican a este reporte: {formatItems(selected.ignoredFilters)}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          size="giant"
          label="Cancelar"
          onClick={handleClose}
          disabled={isSubmitting}
          className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:w-auto!"
        />
        <Button
          type="button"
          size="giant"
          label={isSubmitting ? "Generando..." : "Generar"}
          onClick={() => void handleConfirm()}
          disabled={!canConfirm}
          isLoading={isSubmitting}
          className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:w-auto!"
        />
      </div>
    </Modal>
  );
}
