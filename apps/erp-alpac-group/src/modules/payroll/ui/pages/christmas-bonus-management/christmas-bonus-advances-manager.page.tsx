import { Breadcrumb, Button, useTheme } from "@alpac/design-system";
import { AdvancesTab } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-tab/advances-tab";
import { christmasBonusPrimaryButtonClassName } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { m } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Vista del Manager en Gestión de Trabajo: solo adelantos de aguinaldo,
// acotados a la sucursal y al área del usuario en sesión.
export const ChristmasBonusAdvancesManagerPage = () => {
  const navigate = useNavigate();
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const { baseUrl } = useBaseUrl();
  const { theme } = useTheme();
  const { urlImage, neutralUrlImage } = useCompanyStore();
  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4"
    >
      <div className="flex justify-start">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Adelanto de aguinaldos",
              url: `${baseUrl}/christmas-bonus-advances`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col justify-center">
          <h3 className="m-0! p-0!">Adelanto de aguinaldos</h3>
          <small className="mt-2 text-gray-500 dark:text-gray-300">
            Gestione los adelantos de aguinaldo del personal
          </small>
        </div>
        <img
          className="h-12 w-auto object-contain sm:h-16 md:h-20"
          src={activeLogo}
          alt="logo alpac"
        />
      </div>

      <div className="flex justify-start">
        <Button
          type="button"
          size="giant"
          label="Solicitar adelanto"
          styles={{ width: "max-content" }}
          className={christmasBonusPrimaryButtonClassName}
          onClick={() => setIsRequestOpen(true)}
        />
      </div>

      <div className="relative mx-auto w-full rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272B34]">
        <AdvancesTab
          scopeToUser
          isRequestOpen={isRequestOpen}
          onRequestClose={() => setIsRequestOpen(false)}
        />
      </div>
    </m.div>
  );
};
