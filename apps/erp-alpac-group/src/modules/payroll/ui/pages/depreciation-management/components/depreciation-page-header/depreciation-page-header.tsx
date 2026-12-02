import { Button, useTheme } from "@alpac/design-system";
import { FileTextIcon } from "lucide-react";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { disciplinarySecondaryButtonClassName } from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import type { DepreciationPageHeaderProps } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-page-header/depreciation-page-header.types";

export const DepreciationPageHeader = ({
  onOpenReports,
}: DepreciationPageHeaderProps) => {
  const { theme } = useTheme();
  const { urlImage, neutralUrlImage } = useCompanyStore();
  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col justify-center">
          <h3 className="m-0! p-0!">Gestión de Depreciación</h3>
          <small className="mt-2 text-gray-500 dark:text-gray-300">
            Administra las políticas y los períodos de depreciación del personal
          </small>
        </div>
        <img
          className="h-12 w-auto shrink-0 object-contain sm:h-16 md:h-20"
          src={activeLogo}
          alt="logo alpac"
        />
      </div>

      <Button
        type="button"
        size="giant"
        label="Generar reportes"
        icon={<FileTextIcon size={18} />}
        styles={{ width: "max-content" }}
        className={disciplinarySecondaryButtonClassName}
        onClick={onOpenReports}
      />
    </div>
  );
};
