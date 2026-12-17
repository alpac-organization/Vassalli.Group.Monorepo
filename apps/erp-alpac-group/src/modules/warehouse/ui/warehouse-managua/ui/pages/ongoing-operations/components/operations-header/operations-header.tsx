import { Breadcrumb, MetricCard, useTheme } from "@alpac/design-system";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useNavigate } from "react-router-dom";
import { FileClock } from "lucide-react";
import { formatNumber } from "@app/shared/utils/string.utils";

interface OperationsHeaderProps {
  pendingDocuments?: number;
}

export function OperationsHeader({ pendingDocuments = 0 }: OperationsHeaderProps) {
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
              label: "Operaciones en curso",
              url: `${baseUrl}/ongoing-operations`,
            },
          ]}
        />
      </div>

      <div className="flex flex-row justify-between items-start sm:items-center gap-3 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 min-w-0 flex-1">
          <div className="flex flex-col justify-center gap-1 sm:gap-2 min-w-0">
            <h3 className="p-0! m-0! text-lg sm:text-xl md:text-2xl font-bold text-slate-800 dark:text-white">
              Operaciones en Curso
            </h3>
            <small className="text-gray-500 dark:text-gray-300">
              Seguimiento de órdenes operacionales (OP), asignación de clientes y registro de recepción.
            </small>
          </div>

          <div className="w-full sm:w-[280px] shrink-0">
            <MetricCard
              title="Documentos pendientes"
              value={formatNumber(String(pendingDocuments ?? 0))}
              icon={<FileClock size={24} />}
              themeClass="bg-amber-500 text-white"
            />
          </div>
        </div>

        {activeLogo && (
          <img
            className="h-10 sm:h-16 md:h-20 w-auto max-w-[35%] sm:max-w-none object-contain shrink-0 self-start sm:self-center"
            src={activeLogo}
            alt="vassalli group"
          />
        )}
      </div>
    </div>
  );
}
