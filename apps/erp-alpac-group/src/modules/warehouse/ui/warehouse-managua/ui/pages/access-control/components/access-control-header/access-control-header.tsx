import { Breadcrumb, Button, SectionHeader } from "@alpac/design-system";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useNavigate } from "react-router-dom";

export type AccessControlHeaderProps = {
  onGiveEntry?: () => void;
};

export function AccessControlHeader({ onGiveEntry }: AccessControlHeaderProps) {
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
              label: "Control de Acceso",
              url: `${baseUrl}/warehouse-mga/access-control`,
            },
          ]}
        />
      </div>

      <div className="flex flex-row justify-between items-start sm:items-center gap-3 min-w-0">
        <div className="flex flex-col justify-center gap-1 sm:gap-2 min-w-0 flex-1">
          <SectionHeader
            title="Ingreso Vehicular"
            subtitle="Control de Acceso y Gestión de Cola vehicular."
          />
        </div>

        <Button
          type="button"
          size="giant"
          label="Dar entrada nuevo vehículo"
          onClick={onGiveEntry}
          className="w-full! rounded-md! px-6! text-[15px]! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-700!"
        />
      </div>
    </div>
  );
}