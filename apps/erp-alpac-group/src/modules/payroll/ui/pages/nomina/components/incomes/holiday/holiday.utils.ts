import dayjs from "dayjs";
import type { CreateIncomeHolidayRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/create-income.request";
import type {
  BiometricHolidayCandidateResponse,
  ExemptHolidayAvailabilityResponse,
  ExemptHolidayCandidateResponse,
} from "@app/modules/payroll/domain/ApiContract/Responses/incomes-responses/get-payroll-holiday-management.response";
import type {
  HolidaySelectionContext,
  ManualContingencyCollaborator,
} from "@app/modules/payroll/ui/pages/nomina/components/incomes/holiday/holiday.types";

export const MAX_HOLIDAY_OBSERVATION_LENGTH = 500;

export function normalizeIdentification(value?: string | null): string {
  return (value ?? "").toString().replace(/\s+/g, "").replace(/-/g, "").trim().toUpperCase();
}

export function normalizeSearchText(value?: string | null): string {
  return (value ?? "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function findHolidayAvailability(
  candidate: ExemptHolidayCandidateResponse,
  holidayId?: string,
  holidayDate?: string,
): ExemptHolidayAvailabilityResponse | undefined {
  if (!holidayId || !holidayDate) return undefined;
  return candidate.holidays.find(
    (h) => h.holiday_id === holidayId && h.holiday_date === holidayDate,
  );
}

export function getReplacementDateBounds(
  holidayDateIso: string,
  payrollStartIso: string,
  payrollEndIso: string,
): { minDate: string; maxDate: string } {
  const holiday = dayjs(holidayDateIso);
  const payrollStart = dayjs(payrollStartIso);
  const payrollEnd = dayjs(payrollEndIso);

  const weekStart = holiday.add(1, "day");
  const weekEnd = holiday.add(6, "day");

  const min = weekStart.isAfter(payrollStart, "day") ? weekStart : payrollStart;
  const max = weekEnd.isBefore(payrollEnd, "day") ? weekEnd : payrollEnd;

  return {
    minDate: min.format("YYYY-MM-DD"),
    maxDate: max.format("YYYY-MM-DD"),
  };
}

export function isValidReplacementDate(
  replacementDateIso: string | null | undefined,
  holidayDateIso: string,
  payrollStartIso: string,
  payrollEndIso: string,
): boolean {
  if (!replacementDateIso) return false;
  const rep = dayjs(replacementDateIso);
  const holiday = dayjs(holidayDateIso);
  const payrollStart = dayjs(payrollStartIso);
  const payrollEnd = dayjs(payrollEndIso);

  if (!rep.isValid() || !holiday.isValid() || !payrollStart.isValid() || !payrollEnd.isValid()) {
    return false;
  }

  const afterHoliday = rep.isAfter(holiday, "day");
  const withinSixDays = !rep.isAfter(holiday.add(6, "day"), "day");
  const inPayrollPeriod =
    !rep.isBefore(payrollStart, "day") && !rep.isAfter(payrollEnd, "day");

  return afterHoliday && withinSixDays && inPayrollPeriod;
}

export function formatMarkTime(isoDateTime?: string | null): string {
  if (!isoDateTime) return "—";
  const parsed = dayjs(isoDateTime);
  if (!parsed.isValid()) return "—";
  return parsed.format("HH:mm");
}

export function buildHolidayIncomePayload(params: {
  context: HolidaySelectionContext;
  selectedBiometricIds: Set<string>;
  selectedExemptIds: Set<string>;
  biometricCandidates: BiometricHolidayCandidateResponse[];
  exemptCandidates: ExemptHolidayCandidateResponse[];
  manualContingencyEntries: ManualContingencyCollaborator[];
}): CreateIncomeHolidayRequest[] {
  const {
    context,
    selectedBiometricIds,
    selectedExemptIds,
    biometricCandidates,
    exemptCandidates,
    manualContingencyEntries,
  } = params;

  const byIdentification = new Map<string, CreateIncomeHolidayRequest>();
  const baseHolidayItem = {
    holiday_id: context.holiday.holiday_id,
    holiday_date: context.holiday.holiday_date,
    is_compensated: context.isCompensated,
    replacement_date: context.isCompensated ? context.replacementDate : null,
  };

  for (const candidate of biometricCandidates) {
    if (candidate.already_registered) continue;
    const normalizedId = normalizeIdentification(candidate.identification_number);
    if (!normalizedId || !selectedBiometricIds.has(normalizedId)) continue;

    byIdentification.set(normalizedId, {
      identification_number: normalizedId,
      holidays: [
        {
          ...baseHolidayItem,
          source: "BiometricClock",
          observation: null,
        },
      ],
    });
  }

  for (const candidate of exemptCandidates) {
    const availability = findHolidayAvailability(
      candidate,
      context.holiday.holiday_id,
      context.holiday.holiday_date,
    );
    if (availability?.already_registered) continue;

    const normalizedId = normalizeIdentification(candidate.identification_number);
    if (!normalizedId || !selectedExemptIds.has(normalizedId)) continue;
    if (byIdentification.has(normalizedId)) continue;

    byIdentification.set(normalizedId, {
      identification_number: normalizedId,
      holidays: [
        {
          ...baseHolidayItem,
          source: "Manual",
          observation: null,
        },
      ],
    });
  }

  for (const manualEntry of manualContingencyEntries) {
    const normalizedId = normalizeIdentification(manualEntry.identification_number);
    const trimmedObservation = manualEntry.observation.trim();
    if (!normalizedId || !trimmedObservation) continue;
    if (trimmedObservation.length > MAX_HOLIDAY_OBSERVATION_LENGTH) continue;
    if (byIdentification.has(normalizedId)) continue;

    byIdentification.set(normalizedId, {
      identification_number: normalizedId,
      holidays: [
        {
          ...baseHolidayItem,
          source: "Manual",
          observation: trimmedObservation,
        },
      ],
    });
  }

  return Array.from(byIdentification.values());
}

export type ValidateHolidayPayloadResult =
  | { ok: true; rows: CreateIncomeHolidayRequest[] }
  | { ok: false; error: string };

export function validateHolidayIncomePayload(
  rows: CreateIncomeHolidayRequest[] | undefined,
): ValidateHolidayPayloadResult {
  if (!rows || rows.length === 0) {
    return {
      ok: false,
      error: "Debe seleccionar al menos un colaborador para registrar el feriado.",
    };
  }

  const seenIds = new Set<string>();
  for (const row of rows) {
    const id = normalizeIdentification(row.identification_number);
    if (!id) {
      return {
        ok: false,
        error: "Todos los colaboradores deben tener número de identificación válido.",
      };
    }
    if (seenIds.has(id)) {
      return {
        ok: false,
        error: `Colaborador duplicado en la lista: ${id}.`,
      };
    }
    seenIds.add(id);

    if (!row.holidays || row.holidays.length === 0) {
      return {
        ok: false,
        error: `Debe especificar al menos un feriado para el colaborador ${id}.`,
      };
    }

    for (const holiday of row.holidays) {
      if (!holiday.holiday_id || !holiday.holiday_date) {
        return {
          ok: false,
          error: `Feriado inválido para el colaborador ${id}.`,
        };
      }
      if (holiday.is_compensated && !holiday.replacement_date) {
        return {
          ok: false,
          error: "Debe indicar la fecha de reposición cuando el feriado tiene reposición.",
        };
      }
      if (!holiday.is_compensated && holiday.replacement_date) {
        return {
          ok: false,
          error: "No debe enviarse fecha de reposición cuando no aplica reposición.",
        };
      }
      if (
        holiday.observation &&
        holiday.observation.length > MAX_HOLIDAY_OBSERVATION_LENGTH
      ) {
        return {
          ok: false,
          error: `La observación del colaborador ${id} excede los ${MAX_HOLIDAY_OBSERVATION_LENGTH} caracteres.`,
        };
      }
    }
  }

  return { ok: true, rows };
}
