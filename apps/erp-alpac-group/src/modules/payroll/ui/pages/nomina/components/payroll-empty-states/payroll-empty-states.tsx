import { memo } from "react";
import { Button } from "@alpac/design-system";
import { FileX } from "lucide-react";

const CHANGE_BUTTON_CLASS =
  "w-full! sm:w-61.5! min-h-12! py-2! px-4! text-[14px]! leading-snug! text-center! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! flex! items-center! justify-center!";

type NoPayrollInProgressProps = {
  isInitializing: boolean;
  onInitialize: () => void;
  onChangeSelection: () => void;
};

function NoPayrollInProgressBase({
  isInitializing,
  onInitialize,
  onChangeSelection,
}: NoPayrollInProgressProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-[#272b34] rounded-xl border border-slate-200 dark:border-neutral-700 shadow-sm mt-4">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-neutral-800 mb-4">
        <FileX
          size={32}
          className="text-slate-400 dark:text-slate-500"
          strokeWidth={1.5}
        />
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
        No hay nómina en curso
      </h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
        No se ha inicializado un proceso de nómina para el tipo seleccionado .
        Inicia uno ahora para comenzar a gestionarlo o cambia al tipo de nómina
        y sucursal que desea consultar.
      </p>

      <div className="flex w-full max-w-2xl flex-col gap-6 sm:flex-row sm:justify-center">
        <Button
          label="Inicializar nómina"
          onClick={onInitialize}
          disabled={isInitializing}
          isLoading={isInitializing}
          className="w-full! sm:w-61.5! min-h-12! py-2! text-[14px]! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! flex! items-center! justify-center!"
        />
        <Button
          label="Cambiar tipo de nómina"
          onClick={onChangeSelection}
          className={`${CHANGE_BUTTON_CLASS} gap-2!`}
        />
      </div>
    </div>
  );
}

type PayrollStatusUnknownProps = {
  onChangeSelection: () => void;
};

function PayrollStatusUnknownBase({
  onChangeSelection,
}: PayrollStatusUnknownProps) {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-neutral-700 dark:bg-[#272b34]">
      <h3 className="mb-2 text-xl font-bold text-slate-800 dark:text-white">
        No se pudo verificar el estado de la nómina
      </h3>
      <p className="mx-auto mb-8 max-w-md text-slate-500 dark:text-slate-400">
        Intente con otra combinación de tipo de nómina y sucursal para continuar
        la consulta.
      </p>
      <Button
        label="Cambiar tipo de nómina"
        onClick={onChangeSelection}
        className={CHANGE_BUTTON_CLASS}
      />
    </div>
  );
}

export const NoPayrollInProgress = memo(NoPayrollInProgressBase);

export const PayrollStatusUnknown = memo(PayrollStatusUnknownBase);
