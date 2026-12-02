import { Button, Modal } from "@alpac/design-system";
import { BuildingIcon, UserIcon, type LucideIcon } from "lucide-react";
import { useState } from "react";
import {
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import type { DepreciationReportsModalProps } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports-modal/depreciation-reports-modal.types";
import type { DepreciationReportType } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";

type ReportOption = {
  type: DepreciationReportType;
  title: string;
  description: string;
  Icon: LucideIcon;
};

const REPORT_OPTIONS: ReportOption[] = [
  {
    type: "branch-history",
    title: "Historial por sucursal",
    description: "Períodos y pagos de depreciación de una sucursal.",
    Icon: BuildingIcon,
  },
  {
    type: "collaborator-history",
    title: "Historial por colaborador",
    description: "Pagos de depreciación recibidos por un colaborador.",
    Icon: UserIcon,
  },
];

const optionBaseClassName =
  "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors cursor-pointer";
const optionSelectedClassName =
  "border-alpac-primary-500 bg-alpac-primary-500/10 dark:border-alpac-primary-500";
const optionIdleClassName =
  "border-slate-300 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700/30";

export const DepreciationReportsModal = ({
  isOpen,
  onClose,
  onContinue,
}: DepreciationReportsModalProps) => {
  const [selectedType, setSelectedType] = useState<DepreciationReportType | null>(
    null,
  );

  const handleClose = () => {
    setSelectedType(null);
    onClose();
  };

  const handleContinue = () => {
    if (!selectedType) return;
    onContinue(selectedType);
    setSelectedType(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      variant="form"
      size="2xl"
      title="Generar reportes"
      description="Seleccione el reporte de depreciación que desea generar"
    >
      <div className="flex flex-col gap-5">
        <div
          role="radiogroup"
          aria-label="Tipo de reporte"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {REPORT_OPTIONS.map(({ type, title, description, Icon }) => {
            const isSelected = selectedType === type;

            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedType(type)}
                className={`${optionBaseClassName} ${isSelected ? optionSelectedClassName : optionIdleClassName}`}
              >
                <Icon size={22} className="mt-0.5 shrink-0" />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-semibold">{title}</span>
                  <span className="text-sm text-slate-500 dark:text-slate-300">
                    {description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-t-slate-300 dark:border-t-neutral-600 -mx-6"></div>

        <div className="flex min-w-0 flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            styles={{ width: "max-content" }}
            className={disciplinarySecondaryButtonClassName}
            onClick={handleClose}
          />
          <Button
            type="button"
            size="giant"
            label="Continuar"
            styles={{ width: "max-content" }}
            disabled={!selectedType}
            className={disciplinaryPrimaryButtonClassName}
            onClick={handleContinue}
          />
        </div>
      </div>
    </Modal>
  );
};
