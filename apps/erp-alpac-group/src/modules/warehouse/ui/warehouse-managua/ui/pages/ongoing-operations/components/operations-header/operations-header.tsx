import { Breadcrumb, MetricCard } from "@alpac/design-system";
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
        <div className="flex flex-col justify-center gap-1 sm:gap-2 min-w-0 flex-1">
          <h3 className="p-0! m-0! text-lg sm:text-xl md:text-2xl font-bold text-slate-800 dark:text-white">
            Operaciones en Curso
          </h3>
          <small className="text-gray-500 dark:text-gray-300">
            Seguimiento de órdenes operacionales (OP), asignación de clientes y registro de recepción.
          </small>
        </div>

        <div className="w-full sm:w-[220px] shrink-0">
          <MetricCard
            title="Documentos pendientes"
            value={formatNumber(String(pendingDocuments ?? 0))}
            icon={<FileClock size={20} />}
            themeClass="bg-amber-500 text-white"
            size="compact"
          />
        </div>
      </div>
    </div>
  );
}
