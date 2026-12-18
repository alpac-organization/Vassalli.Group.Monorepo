import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  Alert,
  Badges,
  Button,
  Checkbox,
  DatePicker,
  type DatePickerValue,
  Dropdown,
  InputText,
  Spinner,
  Textarea,
} from "@alpac/design-system";
import { CalendarDays, Clock, Plus, Users, X } from "lucide-react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useIncomes } from "@app/modules/payroll/ui/hooks/incomes/useIncomes";
import { useCollaborators } from "@app/modules/payroll/ui/hooks/collaborator/useCollaborators";
import type { CollaboratorRequest } from "@app/modules/payroll/domain/ApiContract/Requests/collaborator-requests/collaborator.request";
import type { GetPayrollHolidayManagementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/get-payroll-holiday-management.request";
import type { GetCollaboratorsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/collaborator-responses/get-collaborators.response";
import { isOffboardedStatus } from "@app/modules/payroll/domain/enums/collaborator-enums/collaborator-status.enum";
import {
  getWorkedHolidaySourceBadgeColor,
  getWorkedHolidaySourceLabel,
} from "@app/modules/payroll/domain/enums/income-enums/worked-holiday-source.enum";
import { CollaboratorSummary } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/collaborator-summary";
import { toApiDate } from "@app/shared/utils/date.utils";
import {
  formatDate,
  formatIdentificationNumber,
} from "@app/shared/utils/string.utils";
import type {
  HolidayProps,
  HolidaySelectionContext,
  ManualContingencyCollaborator,
} from "@app/modules/payroll/ui/pages/nomina/components/incomes/holiday/holiday.types";
import {
  MAX_HOLIDAY_OBSERVATION_LENGTH,
  buildHolidayIncomePayload,
  findHolidayAvailability,
  formatMarkTime,
  getReplacementDateBounds,
  isValidReplacementDate,
  normalizeIdentification,
  normalizeSearchText,
} from "@app/modules/payroll/ui/pages/nomina/components/incomes/holiday/holiday.utils";

const inputClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";

function toggleSetItem(prev: Set<string>, id: string): Set<string> {
  const normalized = normalizeIdentification(id);
  const next = new Set(prev);
  if (next.has(normalized)) next.delete(normalized);
  else next.add(normalized);
  return next;
}

function toggleAllSetItems(prev: Set<string>, ids: string[]): Set<string> {
  const next = new Set(prev);
  const allSelected = ids.length > 0 && ids.every((id) => next.has(id));
  if (allSelected) {
    ids.forEach((id) => next.delete(id));
  } else {
    ids.forEach((id) => next.add(id));
  }
  return next;
}

export const Holiday = ({
  payrollId,
  branchId,
  onPayloadChange,
}: HolidayProps) => {
  const { companyId, moduleCode, identificationNumber } = useUserStore();
  const { getMappedError } = useMappedError();

  const [selectedHolidayKey, setSelectedHolidayKey] = useState<string>("");
  const [isCompensated, setIsCompensated] = useState<boolean>(false);
  const [replacementDate, setReplacementDate] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [selectedBiometricIds, setSelectedBiometricIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [selectedExemptIds, setSelectedExemptIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [manualContingencyEntries, setManualContingencyEntries] = useState<
    ManualContingencyCollaborator[]
  >([]);

  const [showManualForm, setShowManualForm] = useState<boolean>(false);
  const [manualSearchInput, setManualSearchInput] = useState<string>("");
  const [manualSearchQuery, setManualSearchQuery] = useState<string>("");
  const [foundManualCollaborator, setFoundManualCollaborator] =
    useState<GetCollaboratorsResponse | null>(null);
  const [manualObservation, setManualObservation] = useState<string>("");
  const [manualFormError, setManualFormError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setManualSearchQuery(manualSearchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [manualSearchInput]);

  const manualSearchFilters = useMemo<CollaboratorRequest | undefined>(
    () =>
      showManualForm &&
      !foundManualCollaborator &&
      Boolean(companyId && moduleCode && branchId) &&
      manualSearchQuery.length >= 2
        ? {
            company_id: companyId,
            module_code: moduleCode,
            branch_id: branchId,
            area_id: "",
            full_name: manualSearchQuery,
            page_number: 1,
            page_size: 10,
          }
        : undefined,
    [
      showManualForm,
      foundManualCollaborator,
      companyId,
      moduleCode,
      branchId,
      manualSearchQuery,
    ],
  );

  const { GetCollaboratorsQuery } = useCollaborators({
    Collaboratorsfilters: manualSearchFilters,
  });

  const manualSearchResults = useMemo(() => {
    if (!manualSearchFilters) return [];
    const selfId = normalizeIdentification(identificationNumber);
    const list = GetCollaboratorsQuery.data?.data ?? [];
    return list.filter((col) => {
      const colId = normalizeIdentification(col.identification_number);
      return colId !== selfId && !isOffboardedStatus(col.status);
    });
  }, [
    manualSearchFilters,
    GetCollaboratorsQuery.data?.data,
    identificationNumber,
  ]);

  const basePayload = useMemo<GetPayrollHolidayManagementRequest | undefined>(
    () =>
      companyId && moduleCode && branchId && payrollId
        ? {
            company_id: companyId,
            module_code: moduleCode,
            branch_id: branchId,
            payroll_id: payrollId,
          }
        : undefined,
    [companyId, moduleCode, branchId, payrollId],
  );

  const { GetPayrollHolidayManagement: baseQuery } = useIncomes({
    holidayManagementPayload: basePayload,
  });

  const periodHolidays = useMemo(
    () => baseQuery.data?.holidays ?? [],
    [baseQuery.data?.holidays],
  );

  const selectedHoliday = useMemo(
    () =>
      periodHolidays.find(
        (h) => `${h.holiday_id}__${h.holiday_date}` === selectedHolidayKey,
      ) ?? null,
    [periodHolidays, selectedHolidayKey],
  );

  const effectiveSelectedHolidayKey = selectedHoliday ? selectedHolidayKey : "";

  const replacementBounds = useMemo(() => {
    if (!selectedHoliday || !baseQuery.data) {
      return null;
    }
    return getReplacementDateBounds(
      selectedHoliday.holiday_date,
      baseQuery.data.start_date,
      baseQuery.data.end_date,
    );
  }, [selectedHoliday, baseQuery.data]);

  const isReplacementDateValid = useMemo(() => {
    if (!selectedHoliday || !baseQuery.data || !isCompensated) return false;
    return isValidReplacementDate(
      replacementDate,
      selectedHoliday.holiday_date,
      baseQuery.data.start_date,
      baseQuery.data.end_date,
    );
  }, [selectedHoliday, baseQuery.data, isCompensated, replacementDate]);

  const canEvaluateCandidates = useMemo(() => {
    if (!selectedHoliday) return false;
    if (!selectedHoliday.falls_on_sunday) return true;
    if (!selectedHoliday.is_global) return false;
    return isCompensated && isReplacementDateValid;
  }, [selectedHoliday, isCompensated, isReplacementDateValid]);

  const detailPayload = useMemo<GetPayrollHolidayManagementRequest | undefined>(
    () => {
      if (!basePayload || !selectedHoliday || !canEvaluateCandidates) {
        return undefined;
      }
      if (selectedHoliday.falls_on_sunday && isCompensated && isReplacementDateValid) {
        return {
          ...basePayload,
          holiday_id: selectedHoliday.holiday_id,
          replacement_date: replacementDate!,
        };
      }
      return {
        ...basePayload,
        holiday_id: selectedHoliday.holiday_id,
      };
    },
    [
      basePayload,
      selectedHoliday,
      canEvaluateCandidates,
      isCompensated,
      isReplacementDateValid,
      replacementDate,
    ],
  );

  const { GetPayrollHolidayManagement: detailQuery } = useIncomes({
    holidayManagementPayload: detailPayload,
  });

  const activeManagementData = detailQuery.data ?? baseQuery.data;

  const biometricWarningMessage = useMemo(() => {
    if (detailQuery.isFetching) return null;
    if (detailQuery.isError) {
      return (
        getMappedError(detailQuery.error).description ||
        "No se pudieron consultar los marcajes biométricos. Puedes seleccionar exentos o usar el registro manual por contingencia."
      );
    }
    if (detailQuery.data?.biometric_unavailable) {
      return (
        detailQuery.data.biometric_warning ||
        "No se pudieron consultar los marcajes biométricos. Puedes seleccionar exentos o usar el registro manual por contingencia."
      );
    }
    return null;
  }, [
    detailQuery.isFetching,
    detailQuery.isError,
    detailQuery.error,
    detailQuery.data,
    getMappedError,
  ]);

  const holidayContext = useMemo<HolidaySelectionContext | null>(() => {
    if (!selectedHoliday || !canEvaluateCandidates) return null;
    return {
      holiday: selectedHoliday,
      isCompensated: selectedHoliday.falls_on_sunday ? isCompensated : false,
      replacementDate:
        selectedHoliday.falls_on_sunday && isCompensated
          ? replacementDate
          : null,
    };
  }, [selectedHoliday, canEvaluateCandidates, isCompensated, replacementDate]);

  const biometricCandidates = useMemo(() => {
    if (!selectedHoliday || !activeManagementData || !canEvaluateCandidates) {
      return [];
    }
    return activeManagementData.biometric_candidates.filter(
      (c) =>
        c.holiday_id === selectedHoliday.holiday_id &&
        c.holiday_date === selectedHoliday.holiday_date,
    );
  }, [selectedHoliday, activeManagementData, canEvaluateCandidates]);

  const exemptCandidates = useMemo(() => {
    if (!selectedHoliday || !activeManagementData || !canEvaluateCandidates) {
      return [];
    }
    return activeManagementData.exempt_candidates.filter((c) =>
      Boolean(
        findHolidayAvailability(
          c,
          selectedHoliday.holiday_id,
          selectedHoliday.holiday_date,
        ),
      ),
    );
  }, [selectedHoliday, activeManagementData, canEvaluateCandidates]);

  const registeredForHoliday = useMemo(() => {
    if (!selectedHoliday || !activeManagementData) return [];
    return activeManagementData.registered_worked_holidays.filter(
      (r) =>
        r.holiday_id === selectedHoliday.holiday_id &&
        r.holiday_date === selectedHoliday.holiday_date,
    );
  }, [selectedHoliday, activeManagementData]);

  const normalizedSearch = normalizeSearchText(searchTerm);

  const filteredBiometricCandidates = useMemo(() => {
    if (!normalizedSearch) return biometricCandidates;
    return biometricCandidates.filter((c) =>
      normalizeSearchText(c.full_name).includes(normalizedSearch),
    );
  }, [biometricCandidates, normalizedSearch]);

  const filteredExemptCandidates = useMemo(() => {
    if (!normalizedSearch) return exemptCandidates;
    return exemptCandidates.filter((c) =>
      normalizeSearchText(c.full_name).includes(normalizedSearch),
    );
  }, [exemptCandidates, normalizedSearch]);

  const availableBiometricIds = useMemo(
    () =>
      filteredBiometricCandidates
        .filter((c) => !c.already_registered)
        .map((c) => normalizeIdentification(c.identification_number)),
    [filteredBiometricCandidates],
  );

  const availableExemptIds = useMemo(
    () =>
      filteredExemptCandidates
        .filter(
          (c) =>
            !findHolidayAvailability(
              c,
              selectedHoliday?.holiday_id,
              selectedHoliday?.holiday_date,
            )?.already_registered,
        )
        .map((c) => normalizeIdentification(c.identification_number)),
    [filteredExemptCandidates, selectedHoliday],
  );

  const resetManualForm = useCallback(() => {
    setManualSearchInput("");
    setManualSearchQuery("");
    setFoundManualCollaborator(null);
    setManualObservation("");
    setManualFormError(null);
  }, []);

  const resetSelections = useCallback(() => {
    setSelectedBiometricIds(new Set());
    setSelectedExemptIds(new Set());
    setManualContingencyEntries([]);
    setShowManualForm(false);
    resetManualForm();
  }, [resetManualForm]);

  const handleSelectHoliday = useCallback(
    (value: string) => {
      setSelectedHolidayKey(value);
      const nextHoliday = periodHolidays.find(
        (h) => `${h.holiday_id}__${h.holiday_date}` === value,
      );
      setIsCompensated(false);
      setReplacementDate(nextHoliday?.suggested_replacement_date ?? null);
      resetSelections();
    },
    [periodHolidays, resetSelections],
  );

  useEffect(() => {
    if (!holidayContext) {
      onPayloadChange([], false);
      return;
    }

    const rows = buildHolidayIncomePayload({
      context: holidayContext,
      selectedBiometricIds,
      selectedExemptIds,
      biometricCandidates,
      exemptCandidates,
      manualContingencyEntries,
    });
    onPayloadChange(rows, rows.length > 0);
  }, [
    holidayContext,
    selectedBiometricIds,
    selectedExemptIds,
    biometricCandidates,
    exemptCandidates,
    manualContingencyEntries,
    onPayloadChange,
  ]);

  const toggleBiometric = useCallback((id: string) => {
    setSelectedBiometricIds((prev) => toggleSetItem(prev, id));
  }, []);

  const toggleAllBiometric = useCallback(() => {
    setSelectedBiometricIds((prev) =>
      toggleAllSetItems(prev, availableBiometricIds),
    );
  }, [availableBiometricIds]);

  const toggleExempt = useCallback((id: string) => {
    setSelectedExemptIds((prev) => toggleSetItem(prev, id));
  }, []);

  const toggleAllExempt = useCallback(() => {
    setSelectedExemptIds((prev) => toggleAllSetItems(prev, availableExemptIds));
  }, [availableExemptIds]);

  const handleAddManualContingency = useCallback(() => {
    if (!foundManualCollaborator) return;

    const normalizedId = normalizeIdentification(
      foundManualCollaborator.identification_number,
    );
    const trimmedObs = manualObservation.trim();

    if (!normalizedId) {
      setManualFormError("No se pudo obtener la cédula del colaborador.");
      return;
    }

    if (!trimmedObs) {
      setManualFormError(
        "Debe ingresar una observación justificando el registro manual.",
      );
      return;
    }

    if (trimmedObs.length > MAX_HOLIDAY_OBSERVATION_LENGTH) {
      setManualFormError(
        `La observación no puede superar ${MAX_HOLIDAY_OBSERVATION_LENGTH} caracteres.`,
      );
      return;
    }

    const alreadyRegistered = registeredForHoliday.some(
      (r) => normalizeIdentification(r.identification_number) === normalizedId,
    );
    if (alreadyRegistered) {
      setManualFormError(
        "Este colaborador ya tiene registrado este feriado en la nómina.",
      );
      return;
    }

    const alreadyInBiometric = biometricCandidates.some(
      (c) => normalizeIdentification(c.identification_number) === normalizedId,
    );
    if (alreadyInBiometric) {
      setManualFormError(
        "Este colaborador ya tiene marcaje biométrico; selecciónalo en la lista biométrica.",
      );
      return;
    }

    const alreadyInExempt = exemptCandidates.some(
      (c) => normalizeIdentification(c.identification_number) === normalizedId,
    );
    if (alreadyInExempt) {
      setManualFormError(
        "Este colaborador es exento de marcaje; selecciónalo en la lista de exentos.",
      );
      return;
    }

    const alreadyAdded = manualContingencyEntries.some(
      (e) => normalizeIdentification(e.identification_number) === normalizedId,
    );
    if (alreadyAdded) {
      setManualFormError("Este colaborador ya fue agregado manualmente.");
      return;
    }

    setManualContingencyEntries((prev) => [
      ...prev,
      {
        identification_number: normalizedId,
        full_name: foundManualCollaborator.full_name ?? normalizedId,
        work_position: foundManualCollaborator.job_position ?? "",
        observation: trimmedObs,
      },
    ]);
    resetManualForm();
    setShowManualForm(false);
  }, [
    foundManualCollaborator,
    manualObservation,
    registeredForHoliday,
    biometricCandidates,
    exemptCandidates,
    manualContingencyEntries,
    resetManualForm,
  ]);

  const handleRemoveManualContingency = useCallback((id: string) => {
    const normalized = normalizeIdentification(id);
    setManualContingencyEntries((prev) =>
      prev.filter(
        (e) => normalizeIdentification(e.identification_number) !== normalized,
      ),
    );
  }, []);

  const holidayDropdownOptions = useMemo(
    () =>
      periodHolidays.map((h) => ({
        value: `${h.holiday_id}__${h.holiday_date}`,
        label: `${h.name} (${formatDate(h.holiday_date)}) — ${
          h.is_global ? "Nacional" : "Sucursal"
        }${h.falls_on_sunday ? " · Domingo" : ""}`,
      })),
    [periodHolidays],
  );

  if (baseQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 p-6 dark:border-neutral-700">
        <Spinner size="medium" className="text-alpac-primary-500" />
        <span className="text-sm text-slate-600 dark:text-slate-300">
          Cargando feriados del período...
        </span>
      </div>
    );
  }

  if (baseQuery.isError) {
    return (
      <Alert
        type="error"
        title="Error al cargar feriados"
        message={
          getMappedError(baseQuery.error).description ||
          "No se pudo obtener la configuración de feriados del período actual."
        }
      />
    );
  }

  if (periodHolidays.length === 0) {
    return (
      <Alert
        type="info"
        title="Sin feriados en el período"
        message="El período de nómina activo no tiene feriados configurados para esta sucursal."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Dropdown
          label="Feriado del período"
          isRequired
          placeholder="Seleccione un feriado"
          appearance="dark"
          value={effectiveSelectedHolidayKey}
          onChange={(val) => handleSelectHoliday(String(val ?? ""))}
          options={holidayDropdownOptions}
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={inputClassName}
        />
        {baseQuery.data && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Período activo: {formatDate(baseQuery.data.start_date)} al{" "}
            {formatDate(baseQuery.data.end_date)}
          </p>
        )}
      </div>

      {selectedHoliday && selectedHoliday.falls_on_sunday && !selectedHoliday.is_global && (
        <Alert
          type="warning"
          title="Feriado local en domingo"
          message="Los feriados locales por sucursal que coinciden con domingo no tienen reposición oficial (Art. 68 CT), por lo que no corresponde registro."
        />
      )}

      {selectedHoliday && selectedHoliday.falls_on_sunday && selectedHoliday.is_global && (
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-neutral-700 dark:bg-[#1e2229]">
          <Checkbox
            id="holiday-is-compensated"
            label="Tiene reposición oficial"
            checked={isCompensated}
            labelClassName={labelClassName}
            onChange={(e) => {
              const checked = e.target.checked;
              setIsCompensated(checked);
              if (checked && !replacementDate) {
                setReplacementDate(
                  selectedHoliday.suggested_replacement_date ?? null,
                );
              }
              resetSelections();
            }}
          />

          {!isCompensated ? (
            <Alert
              type="info"
              message="Si el feriado nacional en domingo no tiene reposición habilitada, no se registra pago adicional."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DatePicker
                label="Fecha de reposición"
                labelAbove
                isRequired
                fieldWidth="large"
                labelClassName={labelClassName}
                value={replacementDate ? dayjs(replacementDate) : null}
                minDate={
                  replacementBounds ? dayjs(replacementBounds.minDate) : undefined
                }
                maxDate={
                  replacementBounds ? dayjs(replacementBounds.maxDate) : undefined
                }
                error={
                  replacementDate && !isReplacementDateValid
                    ? "Debe estar en la semana siguiente y dentro de la nómina activa."
                    : undefined
                }
                onChange={(val: DatePickerValue) => {
                  setReplacementDate(toApiDate(val));
                  resetSelections();
                }}
              />
              {selectedHoliday.suggested_replacement_date && (
                <div className="flex items-end pb-1">
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Reposición sugerida :{" "}
                    <strong>
                      {formatDate(selectedHoliday.suggested_replacement_date)}
                    </strong>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {holidayContext && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4">
            <InputText
              label="Buscar colaborador por nombre"
              placeholder="Escribe el nombre del colaborador..."
              className={inputClassName}
              labelClassName={labelClassName}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
            />

            {/* Candidatos con marcaje biométrico */}
            <div className="rounded-lg border border-slate-200 dark:border-neutral-700">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-neutral-700 dark:bg-neutral-800/60">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Con marcaje biométrico ({filteredBiometricCandidates.length})
                  </span>
                </div>
                {!detailQuery.isFetching && availableBiometricIds.length > 0 && (
                  <Checkbox
                    id="select-all-biometric"
                    label="Seleccionar disponibles"
                    labelClassName="text-xs! text-slate-600! dark:text-slate-300!"
                    checked={availableBiometricIds.every((id) =>
                      selectedBiometricIds.has(id),
                    )}
                    onChange={toggleAllBiometric}
                  />
                )}
              </div>

              {detailQuery.isFetching ? (
                <div className="flex items-center gap-2 px-3.5 py-4 text-xs text-slate-500 dark:text-slate-400">
                  <Spinner size="small" className="text-alpac-primary-500" />
                  <span>Consultando marcajes biométricos...</span>
                </div>
              ) : biometricWarningMessage ? (
                <div className="p-3">
                  <Alert
                    type="warning"
                    title="Marcajes biométricos no disponibles"
                    message={biometricWarningMessage}
                  />
                </div>
              ) : filteredBiometricCandidates.length === 0 ? (
                  <p className="px-3.5 py-4 text-xs text-slate-500 dark:text-slate-400">
                    No se encontraron marcajes biométricos para esta fecha.
                  </p>
                ) : (
                  <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto dark:divide-neutral-700">
                    {filteredBiometricCandidates.map((candidate) => {
                      const normId = normalizeIdentification(
                        candidate.identification_number,
                      );
                      const checked = selectedBiometricIds.has(normId);
                      return (
                        <div
                          key={`${candidate.collaborator_id}_${candidate.effective_date_evaluated}`}
                          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                        >
                          <Checkbox
                            id={`bio-${normId}`}
                            disabled={candidate.already_registered}
                            checked={checked}
                            label={candidate.full_name}
                            labelClassName={labelClassName}
                            onChange={() => toggleBiometric(normId)}
                          />
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono">
                              {formatIdentificationNumber(normId)}
                            </span>
                            <span>
                              {formatMarkTime(candidate.first_mark)} –{" "}
                              {formatMarkTime(candidate.last_mark)} (
                              {candidate.worked_hours}h)
                            </span>
                            {candidate.already_registered && (
                              <Badges
                                label="Ya registrado"
                                color="transparent"
                                className="border bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Candidatos exentos de marcaje */}
              <div className="rounded-lg border border-slate-200 dark:border-neutral-700">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-neutral-700 dark:bg-neutral-800/60">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Exentos de marcaje ({filteredExemptCandidates.length})
                    </span>
                  </div>
                  {availableExemptIds.length > 0 && (
                    <Checkbox
                      id="select-all-exempt"
                      label="Seleccionar disponibles"
                      labelClassName="text-xs! text-slate-600! dark:text-slate-300!"
                      checked={availableExemptIds.every((id) =>
                        selectedExemptIds.has(id),
                      )}
                      onChange={toggleAllExempt}
                    />
                  )}
                </div>

                {filteredExemptCandidates.length === 0 ? (
                  <p className="px-3.5 py-4 text-xs text-slate-500 dark:text-slate-400">
                    No hay colaboradores exentos de marcaje para mostrar.
                  </p>
                ) : (
                  <div className="max-h-52 divide-y divide-slate-100 overflow-y-auto dark:divide-neutral-700">
                    {filteredExemptCandidates.map((candidate) => {
                      const normId = normalizeIdentification(
                        candidate.identification_number,
                      );
                      const availability = findHolidayAvailability(
                        candidate,
                        selectedHoliday?.holiday_id,
                        selectedHoliday?.holiday_date,
                      );
                      const isRegistered =
                        availability?.already_registered ?? false;
                      const checked = selectedExemptIds.has(normId);
                      return (
                        <div
                          key={candidate.collaborator_id}
                          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                        >
                          <Checkbox
                            id={`exempt-${normId}`}
                            disabled={isRegistered}
                            checked={checked}
                            label={candidate.full_name}
                            labelClassName={labelClassName}
                            onChange={() => toggleExempt(normId)}
                          />
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono">
                              {formatIdentificationNumber(normId)}
                            </span>
                            <Badges
                              label="Exento"
                              color="transparent"
                              className="border bg-slate-100 text-slate-700 border-slate-200 dark:bg-neutral-700 dark:text-slate-200"
                            />
                            {isRegistered && (
                              <Badges
                                label="Ya registrado"
                                color="transparent"
                                className="border bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Contingencia manual para no exento sin marcaje */}
              <div className="rounded-lg border border-dashed border-slate-300 p-3.5 dark:border-neutral-600">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Registro manual por contingencia (no exentos sin marcaje)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Requiere observación obligatoria justificando la excepción.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="small"
                    label={showManualForm ? "Ocultar" : "Agregar manual"}
                    icon={showManualForm ? <X size={14} /> : <Plus size={14} />}
                    onClick={() => {
                      setShowManualForm((prev) => !prev);
                      resetManualForm();
                    }}
                    className="rounded-md! border border-slate-300 bg-white! px-3! py-1.5! text-xs! text-slate-700! dark:border-neutral-600 dark:bg-neutral-800! dark:text-slate-200!"
                  />
                </div>

                {showManualForm && (
                  <div className="mt-3 flex flex-col gap-3 border-t border-slate-200 pt-3 dark:border-neutral-700">
                    {!foundManualCollaborator ? (
                      <div className="flex flex-col gap-2">
                        <InputText
                          label="Buscar colaborador por nombre"
                          placeholder="Escribe al menos 2 letras del nombre..."
                          className={inputClassName}
                          labelClassName={labelClassName}
                          value={manualSearchInput}
                          onChange={(e) => {
                            setManualSearchInput(e.target.value);
                            setManualFormError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") e.preventDefault();
                          }}
                        />

                        {GetCollaboratorsQuery.isFetching && (
                          <div className="flex items-center gap-2 py-2 text-xs text-slate-500 dark:text-slate-400">
                            <Spinner
                              size="small"
                              className="text-alpac-primary-500"
                            />
                            <span>Buscando colaboradores...</span>
                          </div>
                        )}

                        {GetCollaboratorsQuery.isError && (
                          <Alert
                            type="error"
                            message={
                              getMappedError(
                                GetCollaboratorsQuery.error as unknown as ApiErrorResponse,
                              ).description ||
                              "No se pudo buscar colaboradores por nombre. Intente nuevamente."
                            }
                          />
                        )}

                        {manualSearchQuery.length >= 2 &&
                          !GetCollaboratorsQuery.isFetching &&
                          !GetCollaboratorsQuery.isError &&
                          manualSearchResults.length === 0 && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              No se encontraron colaboradores activos con ese nombre en esta sucursal.
                            </p>
                          )}

                        {manualSearchResults.length > 0 && (
                          <div className="max-h-44 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 dark:divide-neutral-700 dark:border-neutral-700">
                            {manualSearchResults.map((col) => (
                              <button
                                key={col.collaborator_id}
                                type="button"
                                onClick={() => {
                                  setFoundManualCollaborator(col);
                                  setManualSearchInput("");
                                  setManualSearchQuery("");
                                  setManualFormError(null);
                                }}
                                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-neutral-800"
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                                    {col.full_name}
                                  </p>
                                  <p className="truncate text-slate-500 dark:text-slate-400">
                                    {col.job_position || col.work_area}
                                  </p>
                                </div>
                                <span className="shrink-0 font-mono text-slate-500 dark:text-slate-400">
                                  {formatIdentificationNumber(
                                    col.identification_number,
                                  )}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                          <div className="min-w-0 flex-1">
                            <CollaboratorSummary
                              fullName={foundManualCollaborator.full_name ?? ""}
                              workPosition={
                                foundManualCollaborator.job_position ?? ""
                              }
                            />
                          </div>
                          <button
                            type="button"
                            onClick={resetManualForm}
                            aria-label="Quitar colaborador manual"
                            className="rounded-full p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/15"
                          >
                            <X size={18} />
                          </button>
                        </div>

                        <Textarea
                          label="Observación / Justificación"
                          isRequired
                          maxLength={MAX_HOLIDAY_OBSERVATION_LENGTH}
                          enableCharacterCount
                          placeholder="Ej. Falla eléctrica en reloj biométrico..."
                          labelClassName={labelClassName}
                          className={inputClassName}
                          value={manualObservation}
                          onChange={(e) => {
                            setManualObservation(e.target.value);
                            setManualFormError(null);
                          }}
                          error={manualFormError ?? undefined}
                        />

                        <div className="flex justify-end">
                          <Button
                            type="button"
                            size="small"
                            label="Agregar a la lista"
                            icon={<Plus size={14} />}
                            onClick={handleAddManualContingency}
                            className="rounded-md! bg-alpac-primary-500 px-3! py-1.5! text-xs! text-white!"
                          />
                        </div>
                      </div>
                    )}

                    {manualFormError && !foundManualCollaborator && (
                      <Alert type="error" message={manualFormError} />
                    )}
                  </div>
                )}

                {manualContingencyEntries.length > 0 && (
                  <div className="mt-3 flex flex-col divide-y divide-slate-100 rounded-md border border-slate-200 dark:divide-neutral-700 dark:border-neutral-700">
                    {manualContingencyEntries.map((entry) => (
                      <div
                        key={entry.identification_number}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {entry.full_name}{" "}
                            <span className="font-mono font-normal text-slate-500">
                              (
                              {formatIdentificationNumber(
                                entry.identification_number,
                              )}
                              )
                            </span>
                          </p>
                          <p className="truncate text-slate-500 dark:text-slate-400">
                            Obs: {entry.observation}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveManualContingency(
                              entry.identification_number,
                            )
                          }
                          aria-label="Quitar de la lista"
                          className="rounded p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
        </div>
      )}

      {/* Resumen de feriados ya registrados */}
      {selectedHoliday && registeredForHoliday.length > 0 && (
        <div className="rounded-lg border border-slate-200 dark:border-neutral-700">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-neutral-700 dark:bg-neutral-800/60">
            <CalendarDays className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Ya registrados para este feriado ({registeredForHoliday.length})
            </span>
          </div>
          <div className="max-h-40 divide-y divide-slate-100 overflow-y-auto dark:divide-neutral-700">
            {registeredForHoliday.map((item) => (
              <div
                key={item.worked_holiday_id}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {item.full_name}
                  </span>{" "}
                  <span className="font-mono text-slate-500">
                    ({formatIdentificationNumber(item.identification_number)})
                  </span>
                  {item.observation && (
                    <p className="text-slate-500 dark:text-slate-400">
                      {item.observation}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {item.is_compensated && item.replacement_date && (
                    <span className="text-slate-500 dark:text-slate-400">
                      Rep: {formatDate(item.replacement_date)}
                    </span>
                  )}
                  <Badges
                    label={getWorkedHolidaySourceLabel(item.source)}
                    color="transparent"
                    className={`border ${getWorkedHolidaySourceBadgeColor(item.source)}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
