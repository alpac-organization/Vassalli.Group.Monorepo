import { Button, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { useLiquidation } from "@app/modules/payroll/ui/hooks/liquidation/useLiquidation";
import { LiquidationDetailSections } from "@app/modules/payroll/ui/pages/termination-process/components/liquidation-detail-sections/liquidation-detail-sections";
import type { LiquidationDetailModalProps } from "@app/modules/payroll/ui/pages/termination-process/components/liquidation-detail-modal/liquidation-detail-modal.types";
import {
  procesoBajaModalContentClassName,
  procesoBajaModalPanelClassName,
  procesoBajaSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/termination-process/utils/termination-process.constants";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { downloadBlob } from "@app/modules/payroll/ui/utils/reports/report-file";
import { BanIcon, FileDown } from "lucide-react";
import { useEffect, useMemo } from "react";

export const LiquidationDetailModal = ({
  isOpen,
  liquidationId,
  onClose,
}: LiquidationDetailModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestError, handleCloseAlert } = useAlertState();

  const detailFilters = useMemo(
    () =>
      isOpen && liquidationId
        ? {
            company_id: companyId,
            module_code: moduleCode,
            liquidation_id: liquidationId,
          }
        : undefined,
    [companyId, isOpen, liquidationId, moduleCode],
  );

  const { GetLiquidationDetails, DownloadLiquidationPdf } = useLiquidation({
    liquidationDetailFilters: detailFilters,
  });

  const detail = GetLiquidationDetails.data;

  const handleDownloadPdf = async () => {
    if (!companyId || !moduleCode || !liquidationId || !detail) return;
    try {
      const blob = await DownloadLiquidationPdf.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        liquidation_id: liquidationId,
      });
      const fileCode = detail.identification_number || detail.liquidation_id;
      downloadBlob(blob, `ficha-liquidacion-${fileCode}.pdf`);
    } catch (err) {
      const mapped = getMappedError(err as ApiErrorResponse);
      handleRequestError(
        mapped.description || "No se pudo descargar la ficha de liquidación en PDF.",
        "Error al descargar PDF",
      );
    }
  };

  useEffect(() => {
    if (!isOpen) {
      handleCloseAlert();
    }
  }, [isOpen, handleCloseAlert]);

  useEffect(() => {
    if (!isOpen || !GetLiquidationDetails.error) return;
    const mapped = getMappedError(GetLiquidationDetails.error);
    handleRequestError(
      mapped.description || "No se pudo cargar el detalle de la liquidación.",
      "Error al cargar el detalle",
    );
  }, [GetLiquidationDetails.error, getMappedError, handleRequestError, isOpen]);

  return (
    <>
      {AlertComponent}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        variant="default"
        size="7xl"
        title="Detalle de liquidación"
        description="Consulta los totales y el desglose de la liquidación"
        panelClassName={procesoBajaModalPanelClassName}
        contentClassName={procesoBajaModalContentClassName}
      >
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="scrollbar-dashboard min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pr-1">
            {GetLiquidationDetails.isLoading && (
              <Loader title="Cargando detalle de la liquidación..." />
            )}

            {!GetLiquidationDetails.isLoading && !detail && !GetLiquidationDetails.error && (
              <p className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No se encontró la información solicitada.
              </p>
            )}

            {detail && (
              <div className="pb-2">
                <LiquidationDetailSections detail={detail} />
              </div>
            )}
          </div>

          <div className="-mx-4 -mb-4 mt-3 shrink-0 rounded-b-xl border-t border-t-slate-300 bg-white px-4 py-3 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6">
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                size="giant"
                label="Cerrar"
                className={`${procesoBajaSecondaryButtonClassName} w-full min-w-0 sm:w-auto`}
                icon={<BanIcon size={20} />}
                isHiddenLabelOnMobile
                onClick={onClose}
              />
              {detail && (
                <Button
                  type="button"
                  size="giant"
                  label={
                    DownloadLiquidationPdf.isPending
                      ? "Descargando..."
                      : "Descargar Ficha PDF"
                  }
                  className="w-full min-w-0 rounded-md! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! dark:bg-alpac-primary-700! sm:w-auto!"
                  icon={<FileDown size={20} />}
                  isLoading={DownloadLiquidationPdf.isPending}
                  disabled={DownloadLiquidationPdf.isPending}
                  onClick={handleDownloadPdf}
                />
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
