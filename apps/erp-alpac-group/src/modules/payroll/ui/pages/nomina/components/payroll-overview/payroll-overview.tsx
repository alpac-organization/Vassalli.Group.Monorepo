import { memo } from "react";
import { Button } from "@alpac/design-system";
import PayrollCycleFormalization from "@app/modules/payroll/ui/pages/nomina/components/payroll-cycle-formalization/payroll-cycle-formalization";
import PayrollPageHeader from "@app/modules/payroll/ui/pages/nomina/components/payroll-page-header/payroll-page-header";

type PayrollOverviewProps = {
  logoSrc?: string;
  branchName: string | null;
  startDate?: string;
  endDate?: string;
  statusLoading: boolean;
  formalizeLoading: boolean;
  onConfirmFormalizacion: () => Promise<void>;
  onChangeSelection: () => void;
};

function PayrollOverviewBase({
  logoSrc,
  branchName,
  startDate,
  endDate,
  statusLoading,
  formalizeLoading,
  onConfirmFormalizacion,
  onChangeSelection,
}: PayrollOverviewProps) {
  const formalization = (
    <PayrollCycleFormalization
      cicloInicial={startDate ?? "—"}
      cicloFinal={endDate ?? "—"}
      existPayrollInProgress
      statusLoading={statusLoading}
      formalizeLoading={formalizeLoading}
      onConfirmFormalizacion={onConfirmFormalizacion}
    />
  );

  return (
    <>
      <div className="flex flex-col gap-6 lg:hidden">
        <PayrollPageHeader
          logoSrc={logoSrc}
          logoAlt="logo grupo alpac"
          branchName={branchName}
          onRequestChangePayrollSelection={onChangeSelection}
        />
        {formalization}
      </div>

      <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-6 lg:items-start">
        <div className="min-w-0 flex flex-col gap-4">
          <div className="flex flex-col justify-center">
            <h3 className="p-0! m-0!">Gestión de nómina</h3>
            <small className="text-gray-500 dark:text-gray-300">
              Gestión de nómina y estadísticas
            </small>
          </div>
          {formalization}
        </div>
        <div className="w-[18rem] flex flex-col items-end gap-3">
          {logoSrc && (
            <img
              className="h-12 sm:h-16 md:h-20 w-auto object-contain"
              src={logoSrc}
              alt="logo grupo alpac"
            />
          )}

          <Button
            type="button"
            size="giant"
            label="Cambiar tipo de nómina y sucursal"
            onClick={onChangeSelection}
            className="hidden! lg:flex! w-full! lg:w-auto! min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
          />
        </div>
      </div>
    </>
  );
}

export const PayrollOverview = memo(PayrollOverviewBase);
