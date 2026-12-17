import { useMemo, useState } from "react";
import { Alert, Button, Dropdown } from "@alpac/design-system";
import { FileDown } from "lucide-react";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { getCompanyLogoUrl } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import { IrRetentionCertificatePdfDocument } from "@app/modules/payroll/ui/pages/collaborator-profile/components/ir-retention-certificate-bar/ir-retention-certificate-pdf-document";
import { downloadBlob } from "@app/modules/payroll/ui/utils/reports/report-file";
import { useMappedError } from "@app/shared/hooks/useMappedError";

const payrollServices = new PayrollServices(httpHandler);

type IrRetentionCertificateBarProps = {
  collaboratorId: string;
  collaboratorCode?: string;
  companyId: string;
  moduleCode: string;
};

export function IrRetentionCertificateBar({
  collaboratorId,
  collaboratorCode,
  companyId,
  moduleCode,
}: IrRetentionCertificateBarProps) {
  const currentYear = new Date().getFullYear();
  const [fiscalYear, setFiscalYear] = useState<string>(String(currentYear));
  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { getMappedError } = useMappedError();

  const yearOptions = useMemo(
    () =>
      Array.from({ length: 5 }, (_, index) => {
        const year = String(currentYear - index);
        return { label: `Año Fiscal ${year}`, value: year };
      }),
    [currentYear],
  );

  const handleDownload = async () => {
    if (!collaboratorId || !companyId || !moduleCode) return;
    setErrorMessage(null);
    setIsDownloading(true);
    try {
      const yearNumber = Number(fiscalYear) || currentYear;
      const response = await payrollServices.generateReportsPayroll({
        company_id: companyId,
        module_code: moduleCode,
        report_type: "IrRetentionCertificate",
        collaborator_id: collaboratorId,
        year: yearNumber,
      });

      const certificate = response.ir_retention_certificate;
      if (!certificate) {
        setErrorMessage(
          "No se encontró información de retenciones IR para el año fiscal seleccionado.",
        );
        return;
      }

      const { pdf } = await import("@react-pdf/renderer");
      const blob = await pdf(
        <IrRetentionCertificatePdfDocument
          data={certificate}
          logoUrl={getCompanyLogoUrl()}
        />,
      ).toBlob();
      const fileCode = collaboratorCode || collaboratorId;
      downloadBlob(blob, `constancia-ir-${fileCode}-${yearNumber}.pdf`);
    } catch (err) {
      const mapped = getMappedError(err as ApiErrorResponse);
      setErrorMessage(
        mapped.description || "No se pudo generar la constancia de retención de IR.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-lg border border-slate-600 bg-[#272b34] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Constancia de Retención de Renta (IR)
          </h2>
          <p className="text-xs text-slate-400">
            Descarga el certificado anual oficial de retenciones IR en PDF.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:w-48">
            <Dropdown
              label="Año fiscal"
              labelClassName="text-white!"
              appearance="dark"
              options={yearOptions}
              value={fiscalYear}
              onChange={(value) => setFiscalYear(String(value))}
            />
          </div>
          <Button
            type="button"
            size="giant"
            label={isDownloading ? "Generando..." : "Descargar Constancia IR (PDF)"}
            icon={<FileDown size={18} />}
            isLoading={isDownloading}
            disabled={isDownloading}
            onClick={handleDownload}
            className="w-full! rounded-md! bg-alpac-primary-600! text-sm! text-white! hover:bg-alpac-primary-700! sm:w-auto!"
          />
        </div>
      </div>

      {errorMessage && (
        <Alert
          type="error"
          title="Error al descargar constancia"
          message={errorMessage}
          showCloseButton
          onClose={() => setErrorMessage(null)}
        />
      )}
    </div>
  );
}
