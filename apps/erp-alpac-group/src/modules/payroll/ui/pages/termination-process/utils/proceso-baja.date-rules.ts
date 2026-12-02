import type { TerminationTypeEnumMap } from "@app/modules/payroll/domain/enums/termination-enums/termination-type.enum";
import { isTerminationType } from "@app/modules/payroll/ui/pages/termination-process/utils/termination-process.labels";
import {
  addCalendarDays,
  toDateOnlyValue,
  todayUtcDateOnly,
  toDayjsValue,
} from "@app/shared/utils/date.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import dayjs from "dayjs";

export const MAX_RESIGNATION_NOTICE_DAYS = 15;

type TerminationDateRule = {
  noticeApplies: boolean;
  noticeHint: string;
  closeDateHint: string;
  noticeNotApplicableMessage?: string;
};

const DEFAULT_NOTICE_NOT_APPLICABLE_MESSAGE =
  "El preaviso no aplica para este tipo de terminación.";
const DEFAULT_CLOSE_DATE_HINT = "Indique la fecha efectiva de egreso.";

const TERMINATION_DATE_RULES: Record<TerminationTypeEnumMap, TerminationDateRule> = {
  VoluntaryResignation: {
    noticeApplies: true,
    noticeHint:
      "Art. 44: el preaviso es opcional y, si se indica, los días van de 0 a 15. Si esa suma queda en el futuro, el cierre espera hasta ese día. Para cerrarla hoy, deje el preaviso vacío o indique 0 días.",
    closeDateHint: "No se registró preaviso. Indique la fecha efectiva de egreso.",
  },
  UnjustifiedDismissal: {
    noticeApplies: true,
    noticeHint:
      "Art. 45: el preaviso del empleador es opcional. Si es menor a 15 días, la liquidación paga el sustituto. Si no hay aviso, la fecha efectiva se indica al cerrar.",
    closeDateHint: "No se registró preaviso. Indique la fecha efectiva de egreso.",
  },
  JustifiedDismissal: {
    noticeApplies: false,
    noticeHint:
      "Art. 48: el despido es inmediato. El preaviso no aplica y la fecha efectiva se indica al cerrar.",
    closeDateHint:
      "El despido justificado es inmediato. Indique la fecha efectiva de egreso.",
    noticeNotApplicableMessage:
      "El preaviso no aplica para el despido justificado (Art. 48).",
  },
  MutualAgreement: {
    noticeApplies: false,
    noticeHint:
      "El mutuo acuerdo no usa preaviso. Las partes fijan la fecha efectiva al cerrar.",
    closeDateHint: "Indique la fecha efectiva que fijaron las partes.",
    noticeNotApplicableMessage: "El preaviso no aplica para el mutuo acuerdo.",
  },
  ContractExpiration: {
    noticeApplies: false,
    noticeHint:
      "El vencimiento del contrato no usa preaviso. La fecha efectiva se indica al cerrar.",
    closeDateHint: "Indique la fecha en que termina el plazo del contrato.",
    noticeNotApplicableMessage:
      "El preaviso no aplica para el vencimiento del contrato.",
  },
  WorkCompletion: {
    noticeApplies: false,
    noticeHint:
      "La conclusión de la obra o servicio no usa preaviso. La fecha efectiva se indica al cerrar.",
    closeDateHint: "Indique la fecha en que concluyó la obra o el servicio.",
    noticeNotApplicableMessage:
      "El preaviso no aplica para la conclusión de la obra o servicio.",
  },
  EmployeeDeath: {
    noticeApplies: false,
    noticeHint:
      "El fallecimiento no usa preaviso. La fecha efectiva se indica al cerrar.",
    closeDateHint: DEFAULT_CLOSE_DATE_HINT,
    noticeNotApplicableMessage:
      "El preaviso no aplica para el fallecimiento del colaborador.",
  },
  Retirement: {
    noticeApplies: false,
    noticeHint:
      "La jubilación no es la renuncia del Art. 44. La fecha efectiva se indica al cerrar.",
    closeDateHint: "Indique la fecha efectiva de la jubilación.",
    noticeNotApplicableMessage: "El preaviso no aplica para la jubilación.",
  },
  ImmediateResignation: {
    noticeApplies: false,
    noticeHint:
      "La renuncia inmediata no usa preaviso. La fecha efectiva se indica al cerrar.",
    closeDateHint: "Indique la fecha efectiva de la renuncia inmediata.",
    noticeNotApplicableMessage:
      "El preaviso no aplica para la renuncia inmediata.",
  },
};

const getTerminationDateRule = (type?: string | null) =>
  isTerminationType(type) ? TERMINATION_DATE_RULES[type] : null;

export const readNoticeDays = (value?: string | number | null) => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!text) return null;
  const days = Number(text);
  return Number.isInteger(days) ? days : Number.NaN;
};

export const noticeApplies = (type?: string | null) =>
  Boolean(getTerminationDateRule(type)?.noticeApplies);

const noticeDoesNotApplyMessage = (type?: string | null) =>
  getTerminationDateRule(type)?.noticeNotApplicableMessage ??
  DEFAULT_NOTICE_NOT_APPLICABLE_MESSAGE;

export const getNoticeDateHint = (type?: string | null) =>
  getTerminationDateRule(type)?.noticeHint ?? null;

export const getCloseDateHint = (type?: string | null) =>
  getTerminationDateRule(type)?.closeDateHint ?? DEFAULT_CLOSE_DATE_HINT;

export const getNoticeDateError = (
  type?: string | null,
  noticeDate?: string | null,
) => {
  if (type && !noticeApplies(type) && noticeDate?.trim()) {
    return noticeDoesNotApplyMessage(type);
  }

  if (!noticeDate?.trim()) return null;

  const notice = toDayjsValue(noticeDate);
  if (!notice) return "La fecha de preaviso no es válida.";
  if (notice.isAfter(dayjs(), "day")) {
    return "La fecha de preaviso debe ser de hoy hacia atrás.";
  }

  return null;
};

export const getNoticeDaysError = (
  type?: string | null,
  noticeDate?: string | null,
  noticeDays?: string | number | null,
) => {
  const days = readNoticeDays(noticeDays);
  const hasDays = days !== null;

  if (type && !noticeApplies(type) && hasDays) {
    return noticeDoesNotApplyMessage(type);
  }

  if (!noticeApplies(type)) return null;

  const hasDate = Boolean(noticeDate?.trim());

  if (hasDays && !hasDate) {
    return "Los días de preaviso no aplican sin fecha de preaviso.";
  }

  if (hasDate && !hasDays) {
    return "Debe indicar los días de preaviso.";
  }

  if (!hasDays) return null;
  if (Number.isNaN(days)) {
    return "Los días de preaviso deben ser un número entero.";
  }
  if (days < 0) return "Los días de preaviso no pueden ser negativos.";
  if (type === "VoluntaryResignation" && days > MAX_RESIGNATION_NOTICE_DAYS) {
    return "Los días de preaviso de la renuncia deben estar entre 0 y 15.";
  }

  return null;
};

export const getEffectiveDepartureDate = (
  noticeDate?: string | null,
  noticeDays?: number | null,
) => {
  const notice = toDateOnlyValue(noticeDate);
  if (!notice || noticeDays === null || noticeDays === undefined || noticeDays < 0) {
    return null;
  }

  return addCalendarDays(notice, noticeDays);
};

export const formatEffectiveDeparture = (
  noticeDate?: string | null,
  noticeDays?: number | null,
) => {
  const effective = getEffectiveDepartureDate(noticeDate, noticeDays);
  return effective ? formatDate(effective) : null;
};

export const getCloseDepartureError = (
  noticeDate?: string | null,
  noticeDays?: number | null,
  departureDate?: string | null,
) => {
  const effective = getEffectiveDepartureDate(noticeDate, noticeDays);
  const departure = effective ?? toDateOnlyValue(departureDate);

  if (!departure) return "Debe indicar la fecha efectiva de egreso.";
  if (departure > todayUtcDateOnly()) {
    return "La baja solo se puede cerrar a partir de la fecha efectiva.";
  }

  return null;
};

export const isEffectiveDepartureInTheFuture = (
  noticeDate?: string | null,
  noticeDays?: number | null,
) => {
  const effective = getEffectiveDepartureDate(noticeDate, noticeDays);
  return Boolean(effective && effective > todayUtcDateOnly());
};
