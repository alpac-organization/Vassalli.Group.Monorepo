import { memo } from "react";
import { Button } from "@alpac/design-system";

const PRIMARY_BUTTON_CLASS =
  "min-h-12! px-4! text-center! text-[15px]! leading-snug! font-normal! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const KEEP_LOOK_WHEN_DISABLED =
  "disabled:opacity-100! disabled:bg-alpac-primary-500! disabled:dark:bg-alpac-primary-700!";

const buttonClass = (width: string, keepLook: boolean) =>
  `${width} ${PRIMARY_BUTTON_CLASS} ${keepLook ? KEEP_LOOK_WHEN_DISABLED : ""}`;

type PayrollActionsBarProps = {
  isGeneratingReport: boolean;
  isDownloadingTemplate: boolean;
  onGenerateReports: () => void;
  onRegisterIncome: () => void;
  onRegisterDeduction: () => void;
  onRegisterRequest: () => void;
  onDownloadTemplate: () => void;
};

function PayrollActionsBarBase({
  isGeneratingReport,
  isDownloadingTemplate,
  onGenerateReports,
  onRegisterIncome,
  onRegisterDeduction,
  onRegisterRequest,
  onDownloadTemplate,
}: PayrollActionsBarProps) {
  const autoWidth = "w-full! lg:w-auto!";

  return (
    <>
      <div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
        <div className="flex flex-col justify-center">
          <h3 className="p-0! m-0!">Acciones Directas</h3>
          <small className="text-gray-500 dark:text-gray-300">
            Aquí puedes cambiar el tipo de nómina y sucursal, generar reportes
            desde el botón Generar (PDF y, para reporte de nómina, Excel) y
            realizar otras acciones directas.
          </small>
        </div>
      </div>

      <div className="w-full dark:bg-[#272b34]! p-4 rounded-md border border-slate-600 dark:border-neutral-600">
        <div className="w-full flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-start">
          <div className="w-full lg:w-[20rem]">
            <Button
              type="button"
              size="giant"
              label="Generar reportes"
              isLoading={isGeneratingReport}
              disabled={isGeneratingReport}
              onClick={onGenerateReports}
              className={buttonClass("w-full!", isGeneratingReport)}
            />
          </div>
          <Button
            type="button"
            size="giant"
            label="Registrar Ingreso"
            onClick={onRegisterIncome}
            className={buttonClass(autoWidth, isGeneratingReport)}
          />
          <Button
            type="button"
            size="giant"
            label="Registrar Deducción"
            onClick={onRegisterDeduction}
            className={buttonClass(autoWidth, isGeneratingReport)}
          />
          <Button
            size="giant"
            label="Registrar Solicitud"
            onClick={onRegisterRequest}
            className={buttonClass(autoWidth, isGeneratingReport)}
          />
          <Button
            type="button"
            size="giant"
            label="Descargar plantilla Excel"
            disabled={isDownloadingTemplate}
            isLoading={isDownloadingTemplate}
            onClick={onDownloadTemplate}
            className={buttonClass(autoWidth, isDownloadingTemplate)}
          />
        </div>
      </div>
    </>
  );
}

export const PayrollActionsBar = memo(PayrollActionsBarBase);
