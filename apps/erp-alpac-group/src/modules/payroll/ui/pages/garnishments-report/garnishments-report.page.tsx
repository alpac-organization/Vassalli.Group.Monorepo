import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  Dropdown,
  InputText,
  TabHeader,
  useTheme,
  type TabOption,
} from "@alpac/design-system";
import { useQuery } from "@tanstack/react-query";
import { m } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { httpHandler } from "@app/core/adapters";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { Loader } from "@app/shared/components/loaders/loader";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";

const payrollServices = new PayrollServices(httpHandler);

type GarnishmentTabId = "judicial" | "child_support";

const TABS: TabOption<GarnishmentTabId>[] = [
  { id: "judicial", label: "Embargos Judiciales" },
  { id: "child_support", label: "Embargos Alimenticios" },
];

const dropdownClassName =
  "w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

const inputClassName =
  "w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";

const labelClassName = "text-black! dark:text-white!";

export const GarnishmentsReportPage = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { baseUrl } = useBaseUrl();
  const { companyId, moduleCode } = useUserStore();
  const { urlImage, neutralUrlImage } = useCompanyStore();
  const { getMappedError } = useMappedError();
  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

  const [activeTab, setActiveTab] = useState<GarnishmentTabId>("judicial");
  const [selectedBranchId, setSelectedBranchId] = useState<string>("");
  const [selectedPayrollId, setSelectedPayrollId] = useState<string>("");
  const [selectedAreaId, setSelectedAreaId] = useState<string>("");
  const [identificationInput, setIdentificationInput] = useState<string>("");
  const [appliedIdentification, setAppliedIdentification] =
    useState<string>("");

  const { GetBranchesQuery: branchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );
  const { GetAreasByCompany: areasQuery } = useAreas({
    company_id: companyId ?? "",
    module_code: moduleCode ?? "",
  });

  const branchOptions = useMemo(
    () =>
      (branchesQuery.data ?? []).map((b) => ({
        label: b.branch_name,
        value: b.branch_id,
      })),
    [branchesQuery.data],
  );

  const areaOptions = useMemo(
    () =>
      (areasQuery.data ?? []).map((a) => ({
        label: a.work_area_name,
        value: a.work_area_id,
      })),
    [areasQuery.data],
  );

  useEffect(() => {
    if (!selectedBranchId && branchOptions.length > 0) {
      setSelectedBranchId(branchOptions[0].value);
    }
  }, [branchOptions, selectedBranchId]);

  const activePayrollQuery = useQuery({
    queryKey: ["garnishments-active-payroll", companyId, moduleCode, selectedBranchId],
    queryFn: () =>
      payrollServices.getPayrollsProcessStatus({
        companie_id: companyId ?? "",
        module_code: moduleCode ?? "",
        payrol_type: "Ordinary",
        branch_id: selectedBranchId,
      }),
    enabled: Boolean(companyId && moduleCode && selectedBranchId),
    refetchOnWindowFocus: false,
  });

  const closedPeriodsQuery = useQuery({
    queryKey: ["garnishments-closed-periods", companyId, moduleCode, selectedBranchId],
    queryFn: () =>
      payrollServices.getPayrollPeriodsHistory({
        companie_id: companyId ?? "",
        module_code: moduleCode ?? "",
        branch_id: selectedBranchId,
        type: "Ordinary",
        page_number: 1,
        page_size: 50,
      }),
    enabled: Boolean(companyId && moduleCode && selectedBranchId),
    refetchOnWindowFocus: false,
  });

  const periodOptions = useMemo(() => {
    const items: { label: string; value: string }[] = [];
    const activeId = activePayrollQuery.data?.payroll_id;
    if (activePayrollQuery.data?.exist_payroll_in_progress && activeId) {
      items.push({ label: "Nómina en Progreso (Actual)", value: activeId });
    }
    for (const p of closedPeriodsQuery.data ?? []) {
      if (p.payroll_id === activeId) continue;
      items.push({
        label: `${formatDate(p.start_date)} - ${formatDate(p.end_date)}`,
        value: p.payroll_id,
      });
    }
    return items;
  }, [activePayrollQuery.data, closedPeriodsQuery.data]);

  useEffect(() => {
    if (periodOptions.length === 0) {
      setSelectedPayrollId("");
      return;
    }
    if (!periodOptions.some((opt) => opt.value === selectedPayrollId)) {
      setSelectedPayrollId(periodOptions[0].value);
    }
  }, [periodOptions, selectedPayrollId]);

  const reportType =
    activeTab === "judicial" ? "JudicialSeizures" : "ChildSupportGarnishments";

  const reportQuery = useQuery({
    queryKey: [
      "garnishments-report",
      companyId,
      moduleCode,
      selectedPayrollId,
      reportType,
      selectedAreaId,
      appliedIdentification,
    ],
    queryFn: () =>
      payrollServices.generateReportsPayroll({
        company_id: companyId ?? "",
        module_code: moduleCode ?? "",
        payroll_id: selectedPayrollId,
        payroll_type: "Ordinary",
        report_type: reportType,
        identification_number: appliedIdentification || undefined,
        area_id: selectedAreaId || undefined,
      }),
    enabled: Boolean(companyId && moduleCode && selectedPayrollId),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const judicialRows = reportQuery.data?.judicial_seizures ?? [];
  const childSupportRows = reportQuery.data?.child_support_garnishments ?? [];

  const summary = useMemo(() => {
    if (activeTab === "judicial") {
      return {
        count: judicialRows.length,
        deducted: judicialRows.reduce((s, r) => s + (r.amount_deducted ?? 0), 0),
        accumulated: judicialRows.reduce((s, r) => s + (r.total_paid ?? 0), 0),
        balance: judicialRows.reduce((s, r) => s + (r.remaining_balance ?? 0), 0),
      };
    }
    return {
      count: childSupportRows.length,
      deducted: childSupportRows.reduce((s, r) => s + (r.amount_deducted ?? 0), 0),
      accumulated: childSupportRows.reduce((s, r) => s + (r.total_retained ?? 0), 0),
      balance: 0,
    };
  }, [activeTab, judicialRows, childSupportRows]);

  const handleApplyIdentification = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedIdentification(identificationInput.trim());
  };

  const handleClearFilters = () => {
    setSelectedAreaId("");
    setIdentificationInput("");
    setAppliedIdentification("");
  };

  const isLoading = reportQuery.isLoading || reportQuery.isFetching;
  const errorDesc = reportQuery.error
    ? getMappedError(reportQuery.error).description ||
      "No se pudo consultar el reporte de embargos."
    : null;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-4"
    >
      {isLoading && <Loader title="Cargando reporte de embargos..." />}

      <div className="flex justify-start">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Reportes de Embargos",
              url: `${baseUrl}/payroll/embargos-reportes`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h3 className="m-0! p-0!">Reportes de Embargos</h3>
          <small className="text-gray-500 dark:text-gray-300">
            Consulta embargos judiciales y embargos alimenticios aplicados en nómina
          </small>
        </div>
        {activeLogo && (
          <img
            className="h-12 w-auto object-contain sm:h-16"
            src={activeLogo}
            alt="Logo empresa"
          />
        )}
      </div>

      <TabHeader
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as GarnishmentTabId)}
      />

      <form
        onSubmit={handleApplyIdentification}
        className="grid grid-cols-1 items-end gap-4 border-t border-t-slate-600 pt-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-t-neutral-600"
      >
        <Dropdown
          label="Sucursal"
          appearance="dark"
          placeholder="Seleccione sucursal"
          value={selectedBranchId}
          onChange={(v) => setSelectedBranchId(String(v))}
          options={branchOptions}
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={dropdownClassName}
        />

        <Dropdown
          label="Período de Nómina"
          appearance="dark"
          placeholder="Seleccione período"
          value={selectedPayrollId}
          onChange={(v) => setSelectedPayrollId(String(v))}
          options={periodOptions}
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={dropdownClassName}
        />

        <Dropdown
          label="Área de trabajo"
          appearance="dark"
          placeholder="Todas las áreas"
          value={selectedAreaId}
          onChange={(v) => setSelectedAreaId(String(v))}
          options={areaOptions}
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={dropdownClassName}
        />

        <InputText
          label="Cédula"
          className={inputClassName}
          labelClassName={labelClassName}
          type="text"
          placeholder="Número de identificación"
          value={identificationInput}
          onChange={(e) => setIdentificationInput(e.target.value)}
        />

        <div className="flex gap-2">
          <Button
            type="submit"
            size="giant"
            label="Filtrar"
            className="flex-1! rounded-md! bg-alpac-primary-500! text-[15px]! text-white! dark:bg-alpac-primary-700!"
          />
          <Button
            type="button"
            size="giant"
            label="Limpiar"
            onClick={handleClearFilters}
            className="rounded-md! bg-slate-500! text-[15px]! text-white! dark:bg-slate-700!"
          />
        </div>
      </form>

      {errorDesc && (
        <Alert type="error" title="Error en consulta" message={errorDesc} />
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-300 bg-white p-4 dark:border-neutral-700 dark:bg-[#272b34]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Registros</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {summary.count}
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 dark:border-neutral-700 dark:bg-[#272b34]">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Deducido en Período
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.deducted, "NIO")}
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 dark:border-neutral-700 dark:bg-[#272b34]">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeTab === "judicial" ? "Acumulado Pagado" : "Total Retenido"}
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.accumulated, "NIO")}
          </p>
        </div>
        {activeTab === "judicial" && (
          <div className="rounded-lg border border-slate-300 bg-white p-4 dark:border-neutral-700 dark:bg-[#272b34]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saldo Pendiente
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.balance, "NIO")}
            </p>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white dark:border-neutral-700 dark:bg-[#272b34]">
        {activeTab === "judicial" ? (
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-700 dark:bg-[#1f232b] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Colaborador</th>
                <th className="px-4 py-3">Cédula</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3 text-right">%</th>
                <th className="px-4 py-3 text-right">Deducido</th>
                <th className="px-4 py-3 text-right">Deuda Total</th>
                <th className="px-4 py-3 text-right">Pagado</th>
                <th className="px-4 py-3 text-right">Saldo</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-neutral-700">
              {judicialRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                  >
                    No hay embargos judiciales registrados en este período.
                  </td>
                </tr>
              ) : (
                judicialRows.map((row) => (
                  <tr
                    key={`${row.deduction_id}-${row.collaborator_id}`}
                    className="hover:bg-slate-50 dark:hover:bg-neutral-800/50"
                  >
                    <td className="px-4 py-3">{row.collaborator_code || "—"}</td>
                    <td className="px-4 py-3 font-medium">
                      {row.collaborator_full_name || "—"}
                    </td>
                    <td className="px-4 py-3">{row.identification_number || "—"}</td>
                    <td className="px-4 py-3">{row.description || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      {row.percentage != null ? `${row.percentage}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(row.amount_deducted, "NIO")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(row.total_debt, "NIO")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(row.total_paid, "NIO")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(row.remaining_balance, "NIO")}
                    </td>
                    <td className="px-4 py-3">{row.payment_status || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-700 dark:bg-[#1f232b] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Colaborador</th>
                <th className="px-4 py-3">Cédula</th>
                <th className="px-4 py-3">No. Acta / Oficio</th>
                <th className="px-4 py-3">Beneficiario</th>
                <th className="px-4 py-3">Inicio</th>
                <th className="px-4 py-3 text-right">% / Modalidad</th>
                <th className="px-4 py-3 text-right">Deducido</th>
                <th className="px-4 py-3 text-right">Total Retenido</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-neutral-700">
              {childSupportRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                  >
                    No hay embargos alimenticios registrados en este período.
                  </td>
                </tr>
              ) : (
                childSupportRows.map((row) => (
                  <tr
                    key={`${row.deduction_id}-${row.collaborator_id}`}
                    className="hover:bg-slate-50 dark:hover:bg-neutral-800/50"
                  >
                    <td className="px-4 py-3">{row.collaborator_code || "—"}</td>
                    <td className="px-4 py-3 font-medium">
                      {row.collaborator_full_name || "—"}
                    </td>
                    <td className="px-4 py-3">{row.identification_number || "—"}</td>
                    <td className="px-4 py-3">
                      {row.seizure_act_number || row.official_letter_number || "—"}
                    </td>
                    <td className="px-4 py-3">{row.beneficiary_name || "—"}</td>
                    <td className="px-4 py-3">
                      {row.start_date ? formatDate(row.start_date) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.is_percentage
                        ? `${row.percentage ?? 0}%`
                        : "Monto fijo"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(row.amount_deducted, "NIO")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(row.total_retained, "NIO")}
                    </td>
                    <td className="px-4 py-3">{row.payment_status || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </m.div>
  );
};
