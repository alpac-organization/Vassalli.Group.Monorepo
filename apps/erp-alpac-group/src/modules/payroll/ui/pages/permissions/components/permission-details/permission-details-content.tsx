import type { PermissionRequestDetailsContentProps } from "@app/modules/payroll/ui/pages/permissions/components/permission-details/types/permission-details-content.type";
import { Stepper } from "@alpac/design-system";
import { mapApprovalToStepStatus } from "@app/modules/payroll/ui/pages/permissions/components/permission-details/types/permission-steps.type";
import { ImagePreviewGallery } from "@app/shared/components/image-preview-gallery/image-preview-gallery";

export function PermissionRequestDetailsContent({
  details,
}: PermissionRequestDetailsContentProps) {
  const approvalSteps = [
    mapApprovalToStepStatus(details.firstStepApproved),
    mapApprovalToStepStatus(details.secondStepApproved),
  ] as const;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="wrap-break-word text-xl font-bold leading-snug text-slate-900 dark:text-white">
            {details.fullName || "—"}
          </p>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            ID Colaborador: {details.collaboratorCode}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-md bg-slate-100 px-2.5 py-0.5 text-[12px] font-medium text-slate-700 dark:bg-slate-700/50 dark:text-slate-300">
              {details.permissionTypeLabel}
            </span>
            {details.durationModeLabel && (
              <span className="inline-block rounded-md bg-slate-100 px-2.5 py-0.5 text-[12px] font-medium text-slate-700 dark:bg-slate-700/50 dark:text-slate-300">
                {details.durationModeLabel}
              </span>
            )}
          </div>
        </div>
        <span
          className={`shrink-0 rounded-md px-2.5 py-1 text-[13px] font-semibold ${details.statusColorClass}`}
        >
          {details.statusLabel}
        </span>
      </div>

      <div
        className={`grid min-w-0 grid-cols-1 gap-4 ${
          details.showEndDate ? "sm:grid-cols-4" : "sm:grid-cols-3"
        }`}
      >
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            {details.isMedicalAppointment ? "Fecha de cita" : "Fecha de inicio"}
          </p>
          <p className="mt-1 text-[14px] font-bold leading-snug text-slate-900 dark:text-white">
            {details.startDateFormatted}
          </p>
        </div>
        {details.showEndDate && (
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Fecha de fin
            </p>
            <p className="mt-1 text-[14px] font-bold leading-snug text-slate-900 dark:text-white">
              {details.endDateFormatted}
            </p>
          </div>
        )}
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Días solicitados
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              details.requestedDays
                ? "text-white"
                : "text-slate-400 dark:text-slate-500"
            }`}
          >
            {details.requestedDays}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            {details.isVacationType ? "Días a descontar" : "Cantidad de días"}
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              details.deductedDays
                ? "text-white"
                : "text-slate-400 dark:text-slate-500"
            }`}
          >
            {details.deductedDays}
          </p>
        </div>
      </div>

      {details.showTimeRange && (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Hora de inicio
            </p>
            <p className="mt-1 text-[14px] font-bold leading-snug text-slate-900 dark:text-white">
              {details.startTimeFormatted}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Hora de fin
            </p>
            <p className="mt-1 text-[14px] font-bold leading-snug text-slate-900 dark:text-white">
              {details.endTimeFormatted}
            </p>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <p className="mb-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-400">
          Descripción
        </p>
        <div className="min-h-10 rounded-md py-2.5 text-[14px] leading-relaxed text-white">
          {details.description}
        </div>
      </div>

      {details.isMedicalAppointment && details.medicalAppointmentImages.length > 0 && (
        <ImagePreviewGallery images={details.medicalAppointmentImages} />
      )}

      <div className="rounded-lg border border-slate-200/70 p-3.5 dark:border-neutral-600">
        <p className="text-[13px] font-semibold text-slate-200">
          Seguimiento de aprobación
        </p>

        <div className="mt-3 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Aprobación jefe inmediato
            </p>
            <p className="mt-1 text-[14px] font-bold leading-snug text-slate-100">
              {details.managerFullname ?? "—"}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Aprobación administración
            </p>
            <p className="mt-1 text-[14px] font-bold leading-snug text-slate-100">
              {details.administratorFullName ?? "—"}
            </p>
          </div>
        </div>

        <div className="mt-2 overflow-x-auto scrollbar-dashboard">
          <div className="min-w-[18rem] pb-4">
            <Stepper
              className="py-4!"
              steps={["Jefe inmediato", "Administración"]}
              currentStep={0}
              stepStatuses={[...approvalSteps]}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-3 dark:border-neutral-600">
        {details.requestedBy && (
          <p className="text-[13px] text-white">
            <span className="font-medium">Solicitado por:</span>{" "}
            {details.requestedBy}
          </p>
        )}
        <p className="text-[13px] text-white">
          <span className="font-medium">Solicitado el:</span>{" "}
          {details.requestedAtFormatted}
        </p>
      </div>
    </div>
  );
}

