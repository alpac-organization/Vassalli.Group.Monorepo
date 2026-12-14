import type { DatePickerValue } from "@alpac/design-system";
import dayjs, { type Dayjs } from "dayjs";

export function toDateOnly(value: unknown): string {
  if (!value) return "";
  const date = dayjs(value as dayjs.ConfigType);
  return date.isValid() ? date.format("YYYY-MM-DD") : "";
}

export function toDayjsValue(value: string | null | undefined): Dayjs | null {
  if (!value?.trim()) return null;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed : null;
}

/**
 * Obtener objeto de mes y año por separado
 * @param {DatePickerValue} date
 * @returns {{ year:number, month: number }}
 */
export const toYearMonthObject = (date?: DatePickerValue) => {
  if (!date) return { year: undefined, month: undefined };

  const parsed = dayjs.isDayjs(date) ? date : dayjs(date);
  if (!parsed.isValid()) return { year: undefined, month: undefined };

  return {
    year: parsed.year(),
    month: parsed.month() + 1,
  };
};
/**
 * Formatea una fecha y hora a un texto legible en español.
 * @param date - Fecha en formato YYYY-MM-DD
 * @param time - Hora en formato HH:mm:ss
 * @returns string - Fecha y hora formateadas, por ejemplo: "Lunes, 28/10/2026 02:30:00 pm"
 */
export const formatSpanishDateTime = (
  date?: string | null,
  time?: string | null,
): string => {
  if (!date && !time) return "";

  let datePart = "";
  if (date) {
    const parts = date.split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      const parsedDate = new Date(
        Date.UTC(Number(year), Number(month) - 1, Number(day), 12, 0, 0),
      );
      const weekday = parsedDate.toLocaleDateString("es-NI", {
        weekday: "long",
        timeZone: "UTC",
      });
      datePart = `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
    } else {
      datePart = date;
    }
  }

  let timePart = "";
  if (time?.trim()) {
    const [hours, minutes, secondsRaw = "00"] = time.split(":");
    const hourNumber = Number(hours);
    const minuteNumber = Number(minutes);
    const seconds = (secondsRaw || "00").split(".")[0] || "00";
    const secondNumber = Number(seconds);
    if (!Number.isNaN(hourNumber) && !Number.isNaN(minuteNumber)) {
      const period = hourNumber >= 12 ? "pm" : "am";
      const normalizedHour = hourNumber % 12 || 12;
      timePart = `${String(normalizedHour).padStart(2, "0")}:${String(minuteNumber).padStart(2, "0")}:${String(Number.isNaN(secondNumber) ? 0 : secondNumber).padStart(2, "0")} ${period}`;
    } else {
      timePart = time;
    }
  }

  return [datePart, timePart].filter(Boolean).join(" ");
};

/**
 * Convierte un valor de DatePickerValue a formato YYYY-MM-DD para el API.
 * @param date - DatePickerValue | null | undefined
 * @returns string | null
 */
export const toApiDate = (
  date: DatePickerValue | null | undefined,
): string | null => {
  if (!date) return null;
  const d = dayjs((date as DatePickerValue)?.$d ?? date);
  return d.isValid() ? d.format("YYYY-MM-DD") : null;
};

export const TIME_ZONES = {
  MANAGUA: "America/Managua",
} as const;

export type TimeZone = (typeof TIME_ZONES)[keyof typeof TIME_ZONES] | (string & {});

export type TimeWindow = {
  /** Start time in 24h "HH:mm" format. */
  start: string;
  /** End time in 24h "HH:mm" format. */
  end: string;
};

export type ZonedTime = {
  hour: number;
  minute: number;
  second: number;
};

/**
 * Returns the current time parts for a given IANA time zone.
 * Uses Intl, so it is independent of the device/browser local time zone.
 */
export const getZonedTime = (timeZone: TimeZone, date: Date = new Date()): ZonedTime => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes): number => {
    const value = parts.find((part) => part.type === type)?.value;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  return { hour: get("hour"), minute: get("minute"), second: get("second") };
};

/**
 * Checks whether a time falls within any of the provided windows.
 * Supports windows that cross midnight (e.g. 17:00-08:00).
 * Window boundaries are inclusive.
 */
export const isWithinTimeWindows = (
  timeZone: TimeZone,
  windows: TimeWindow[],
  date: Date = new Date(),
): boolean => {
  const { hour, minute } = getZonedTime(timeZone, date);
  const currentMinutes = hour * 60 + minute;

  const toMinutes = (hhmm: string): number => {
    const [h, m] = hhmm.split(":").map((part) => Number(part));
    return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
  };

  return windows.some(({ start, end }) => {
    const startMinutes = toMinutes(start);
    const endMinutes = toMinutes(end);

    // Normal same-day window (e.g. 12:00-13:00)
    if (startMinutes <= endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }

    // Overnight window crossing midnight (e.g. 17:00-08:00)
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  });
};

const formatUtcDateOnly = (date: Date): string => {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}-${day}`;
};

/**
 * Extrae el prefijo YYYY-MM-DD de un string sin aplicar conversión de zona horaria.
 */
export const toDateOnlyValue = (value?: string | null): string | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value?.trim() ?? "");
  if (!match) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
};

/**
 * Devuelve la fecha actual en UTC con formato YYYY-MM-DD.
 */
export const todayUtcDateOnly = (): string => formatUtcDateOnly(new Date());

/**
 * Misma suma que `DateOnly.AddDays`: días de calendario, sin hora ni zona.
 */
export const addCalendarDays = (
  dateOnly: string,
  days: number,
): string | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOnly);
  if (!match || !Number.isInteger(days)) return null;

  const utc = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days),
  );
  return formatUtcDateOnly(utc);
};
