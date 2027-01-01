import { Breadcrumb, Button, useTheme } from "@alpac/design-system";
import { Plus } from "lucide-react";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useNavigate } from "react-router-dom";

interface AssignmentHeaderProps {
  onCreateClick?: () => void;
}

export function AssignmentHeader({ onCreateClick }: AssignmentHeaderProps) {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { theme } = useTheme();
  const { urlImage, neutralUrlImage } = useCompanyStore();

  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

  return (
    <div className="flex flex-col gap-3 sm:gap-4 min-w-0">
      <div className="flex justify-start min-w-0 overflow-x-auto">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Asignaciones",
              url: `${baseUrl}/assignment`,
            },
          ]}
        />
      </div>

      <div className="flex flex-row justify-between items-start sm:items-center gap-3 min-w-0">
        <div className="flex flex-col justify-center gap-1 sm:gap-2 min-w-0 flex-1">
          <h3 className="p-0! m-0! text-lg sm:text-xl md:text-2xl font-bold text-slate-800 dark:text-white">
            Asignaciones Operativas
          </h3>
          <small className="text-gray-500 dark:text-gray-300">
            Seguimiento y gestión de asignaciones operativas de almacén.
          </small>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 self-start sm:self-center">
          {onCreateClick && (
            <Button
              type="button"
              className="justify-center rounded-md! bg-alpac-primary-500 text-white!"
              icon={<Plus className="h-4 w-4" />}
              onClick={onCreateClick}
              label="Crear asignación"
            />
          )}
          {activeLogo && (
            <img
              className="h-10 sm:h-16 md:h-20 w-auto max-w-[35vw] sm:max-w-none object-contain shrink-0"
              src={activeLogo}
              alt="vassalli group"
            />
          )}
        </div>
      </div>
    </div>
  );
}
