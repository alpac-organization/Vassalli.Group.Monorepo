import { AlertTriangle, CheckCircle2, FileWarning, Rows3 } from "lucide-react";

import { Badges, Button, DataTable, type TableColumn } from "@alpac/design-system";

import { formatDate } from "@app/shared/utils/string.utils";

import {
  DRIVER_STATUS_BADGE_CLASS,
  DRIVER_STATUS_LABELS,
} from "../../../../utils/driver-authorization.constants";
import { getAuthorizedDriversSummary } from "../../../../utils/driver-access.mapping";

import type {
  DriverAuthorizationIssue,
  DriverAuthorizationParseResult,
  DriverAuthorizationRecord,
} from "../../../../types/driver-authorization.types";

interface ImportPreviewProps {
  fileName: string;
  result: DriverAuthorizationParseResult;
  onSave: () => void;
  onDiscard: () => void;
  isSaving?: boolean;
}

interface SummaryCardProps {
  label: string;
  value: number;
  tone: "neutral" | "success" | "warning" | "danger";
}

const SUMMARY_TONE: Record<SummaryCardProps["tone"], string> = {
  neutral: "text-slate-800 dark:text-slate-100",
  success: "text-emerald-700 dark:text-emerald-300",
  warning: "text-amber-700 dark:text-amber-300",
  danger: "text-red-700 dark:text-red-300",
};

const SummaryCard = function ({ label, value, tone }: SummaryCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#1f232b]">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <p className={`text-2xl font-bold ${SUMMARY_TONE[tone]}`}>{value}</p>
    </div>
  );
};

const IssueTable = function ({
  title,
  issues,
  tone,
}: {
  title: string;
  issues: DriverAuthorizationIssue[];
  tone: "warning" | "danger";
}) {
  const columns: TableColumn<DriverAuthorizationIssue>[] = [
    {
      key: "row_number",
      label: "Fila Excel",
      render: (issue) => (
        <span className="font-semibold tabular-nums">#{issue.row_number}</span>
      ),
    },
    { key: "driver_name", label: "Conductor" },
    { key: "id_number", label: "Cédula" },
    {
      key: "reason",
      label: "Motivo",
      render: (issue) => (
        <span className="text-sm text-slate-700 dark:text-slate-200">
          {issue.reason}
        </span>
      ),
    },
  ];

  const wrapperClass =
    tone === "danger"
      ? "border-red-200 bg-red-50/60 dark:border-red-900/60 dark:bg-red-900/10"
      : "border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-900/10";

  return (
    <div className={`flex flex-col gap-2 rounded-lg border p-3 ${wrapperClass}`}>
      <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {tone === "danger" ? (
          <FileWarning size={16} />
        ) : (
          <AlertTriangle size={16} />
        )}
        {title} ({issues.length})
      </h4>

      <div className="max-h-64 overflow-auto">
        <DataTable<DriverAuthorizationIssue>
          data={issues}
          columns={columns}
          getRowKey={(issue) => `${issue.row_number}-${issue.reason}`}
          minHeight={0}
        />
      </div>
    </div>
  );
};

const PREVIEW_LIMIT = 100;

export const ImportPreview = function ({
  fileName,
  result,
  onSave,
  onDiscard,
  isSaving = false,
}: ImportPreviewProps) {
  const previewRecords = result.records.slice(0, PREVIEW_LIMIT);
  const hasErrors = result.errors.length > 0;
  const hasWarnings = result.warnings.length > 0;
  const summary = getAuthorizedDriversSummary(result.records);

  const columns: TableColumn<DriverAuthorizationRecord>[] = [
    {
      key: "row_number",
      label: "Fila",
      render: (record) => (
        <span className="tabular-nums text-slate-500 dark:text-slate-400">
          #{record.row_number}
        </span>
      ),
    },
    { key: "client_name", label: "Cliente" },
    {
      key: "driver_name",
      label: "Conductor",
      render: (record) => (
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {record.driver_name}
        </span>
      ),
    },
    { key: "id_number", label: "Cédula" },
    { key: "phone", label: "Teléfono" },
    { key: "truck_plate", label: "Placa cabezal" },
    { key: "trailer_plate", label: "Remolque" },
    { key: "entry_reason", label: "Motivo" },
    { key: "pass_type", label: "Pase" },
    {
      key: "pass_expiration",
      label: "Vence pase",
      render: (record) => formatDate(record.pass_expiration),
    },
    {
      key: "status",
      label: "Estado",
      render: (record) => (
        <Badges
          label={DRIVER_STATUS_LABELS[record.status]}
          color="transparent"
          className={DRIVER_STATUS_BADGE_CLASS[record.status]}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-alpac-primary-200 bg-alpac-primary-50/30 p-4 dark:border-alpac-primary-800 dark:bg-alpac-primary-900/5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Resultado de la lectura
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {fileName} · Hoja: {result.sheet_name}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Rows3 size={14} />
          {result.total_rows} fila(s) leída(s)
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <SummaryCard
          label="Filas leídas"
          value={result.total_rows}
          tone="neutral"
        />
        <SummaryCard
          label="Válidas"
          value={result.records.length}
          tone="success"
        />
        <SummaryCard
          label="Activas"
          value={summary.active}
          tone="success"
        />
        <SummaryCard
          label="Bloqueadas"
          value={summary.blocked}
          tone="danger"
        />
        <SummaryCard
          label="Con error"
          value={result.errors.length}
          tone="danger"
        />
        <SummaryCard
          label="Advertencias"
          value={result.warnings.length}
          tone="warning"
        />
      </div>

      {summary.blocked > 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Los {summary.blocked} conductor(es) bloqueado(s) se guardarán, pero en
          control de acceso aparecerán sin opciones de llegada/salida.
        </p>
      )}

      {hasErrors && (
        <IssueTable
          title="Filas que no se importarán"
          issues={result.errors}
          tone="danger"
        />
      )}

      {hasWarnings && (
        <IssueTable
          title="Advertencias (sí se importarán)"
          issues={result.warnings}
          tone="warning"
        />
      )}

      {result.records.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <CheckCircle2 size={16} className="text-emerald-600" />
            Vista previa de conductores válidos
          </h4>

          <DataTable<DriverAuthorizationRecord>
            data={previewRecords}
            columns={columns}
            getRowKey={(record) => record.id}
          />

          {result.records.length > PREVIEW_LIMIT && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mostrando las primeras {PREVIEW_LIMIT} filas de{" "}
              {result.records.length}. Se guardarán todas las filas válidas.
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          No hay filas válidas para guardar. Corrige el archivo y vuelve a
          cargarlo.
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          size="giant"
          label="Descartar archivo"
          className="text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
          onClick={onDiscard}
          disabled={isSaving}
        />

        <Button
          type="button"
          size="giant"
          label={`Guardar ${result.records.length} conductor(es) válidos`}
          className="text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
          onClick={onSave}
          disabled={result.records.length === 0 || isSaving}
          isLoading={isSaving}
        />
      </div>
    </div>
  );
};
