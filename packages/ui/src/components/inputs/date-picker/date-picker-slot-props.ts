import type { DatePickerProps as MuiDatePickerProps } from "@mui/x-date-pickers/DatePicker";

export type DatePickerFieldWidth = "small" | "medium" | "large";

type MuiSlotProps = NonNullable<MuiDatePickerProps["slotProps"]>;

const lightOutline = "#c2ccd9";
const lightOutlineHover = "#94a3b8";
const lightOutlineFocus = "#2563eb";
const darkOutline = "oklch(44.6% 0.043 257.281)";

const fieldWidthClass: Record<DatePickerFieldWidth, string> = {
   small: "w-full max-w-[156px] sm:w-[156px]",
   medium: "w-full max-w-[220px] sm:w-[220px]",
   large: "w-full min-w-0 flex-1 max-w-none",
};

const calendarPaperSx = {
   bgcolor: "#ffffff",
   color: "#0f172a",
   border: "1px solid #e2e8f0",
   "& .MuiPickersDay-root": {
      color: "#0f172a",
   },
   "& .MuiPickersDay-root.Mui-disabled": {
      color: "#94a3b8 !important",
      opacity: 0.5,
   },
   "& .MuiPickersDay-root .MuiTypography-root": {
      color: "inherit !important",
   },
   "& .MuiPickersDay-root.Mui-selected": {
      color: "#ffffff !important",
      backgroundColor: "#004f9e",
   },
   "& .MuiPickersDay-root.Mui-selected .MuiTypography-root": {
      color: "#ffffff !important",
   },
   "& .MuiPickersDay-root:hover": {
      backgroundColor: "rgba(15, 23, 42, 0.06)",
   },
   "& .MuiDayCalendar-weekDayLabel": {
      color: "#64748b",
   },
   "& .MuiPickersCalendarHeader-label, & .MuiPickersArrowSwitcher-button": {
      color: "#0f172a",
   },
   "& .MuiPickersCalendarHeader-switchViewButton": {
      color: "#0f172a",
   },
   "& .MuiPickersCalendarHeader-switchViewButton .MuiSvgIcon-root": {
      color: "#0f172a",
      fill: "currentColor",
   },
   "& .MuiPickersYear-yearButton, & .MuiPickersMonth-monthButton": {
      color: "#0f172a",
   },
   "& .MuiPickersYear-yearButton.Mui-disabled, & .MuiPickersMonth-monthButton.Mui-disabled": {
      color: "#94a3b8 !important",
   },
   "[data-theme='dark'] &": {
      bgcolor: "#272b34",
      color: "#ffffff",
      border: "1px solid #3e4451",
   },
   "[data-theme='dark'] & .MuiPickersDay-root": {
      color: "#ffffff",
   },
   "[data-theme='dark'] & .MuiPickersDay-root.Mui-selected": {
      color: "#ffffff !important",
      backgroundColor: "rgba(0, 79, 158, 0.35)",
   },
   "[data-theme='dark'] & .MuiPickersDay-root:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.08)",
   },
   "[data-theme='dark'] & .MuiDayCalendar-weekDayLabel": {
      color: "rgba(255, 255, 255, 0.75)",
   },
   "[data-theme='dark'] & .MuiPickersCalendarHeader-label, [data-theme='dark'] & .MuiPickersArrowSwitcher-button": {
      color: "#ffffff",
   },
   "[data-theme='dark'] & .MuiPickersCalendarHeader-switchViewButton": {
      color: "#ffffff",
   },
   "[data-theme='dark'] & .MuiPickersCalendarHeader-switchViewButton .MuiSvgIcon-root": {
      color: "#ffffff",
   },
   "[data-theme='dark'] & .MuiPickersYear-yearButton, [data-theme='dark'] & .MuiPickersMonth-monthButton": {
      color: "#ffffff",
   },
} as const;

function buildTextFieldClassName(fieldWidth: DatePickerFieldWidth) {
   return [
      fieldWidthClass[fieldWidth],
      "!text-[14px]",
      "[&_.MuiOutlinedInput-root]:!h-12 [&_.MuiOutlinedInput-root]:!min-h-12 [&_.MuiOutlinedInput-root]:!max-h-12 [&_.MuiOutlinedInput-root]:!items-center",
      "[&_.MuiOutlinedInput-root]:!bg-white dark:[&_.MuiOutlinedInput-root]:!bg-[#1e222a]",
      "[&_.MuiOutlinedInput-notchedOutline]:!border-ui-border",
      "[&_.MuiOutlinedInput-root:hover_.MuiOutlinedInput-notchedOutline]:!border-ui-border-hover",
      "dark:[&_.MuiOutlinedInput-notchedOutline]:!border-neutral-600",
      "dark:[&_.MuiOutlinedInput-root:hover_.MuiOutlinedInput-notchedOutline]:!border-neutral-500",
      "[&_.MuiOutlinedInput-root.Mui-focused_.MuiOutlinedInput-notchedOutline]:!border-blue-600",
      "dark:[&_.MuiOutlinedInput-root.Mui-focused_.MuiOutlinedInput-notchedOutline]:!border-neutral-500",
      "[&_.MuiOutlinedInput-input]:!text-slate-900 dark:[&_.MuiOutlinedInput-input]:!text-white !text-[14px]",
      "[&_.MuiInputLabel-root]:!text-slate-600 dark:[&_.MuiInputLabel-root]:!text-white [&_.MuiInputLabel-root]:!text-[14px]",
      "[&_.MuiInputLabel-root.Mui-focused]:!text-blue-600 dark:[&_.MuiInputLabel-root.Mui-focused]:!text-white",
      "[&_.MuiOutlinedInput-input::placeholder]:!text-slate-400 dark:[&_.MuiOutlinedInput-input::placeholder]:!text-white/80",
      "[&_.MuiSvgIcon-root]:!text-slate-600 dark:[&_.MuiSvgIcon-root]:!text-white",
      "[&_.MuiIconButton-root]:!text-slate-600 dark:[&_.MuiIconButton-root]:!text-white",
      "[&_.MuiInputBase-root.Mui-disabled]:!cursor-not-allowed",
      "[&_.MuiInputBase-input.Mui-disabled]:!cursor-not-allowed",
   ].join(" ");
}

const textFieldSxBase = {
   color: "#0f172a",
   fontSize: 14,
   "& .MuiInputBase-root.Mui-disabled": {
      cursor: "not-allowed !important",
      "& .MuiOutlinedInput-notchedOutline": {
         cursor: "not-allowed !important",
      },
   },
   "& .MuiInputBase-input.Mui-disabled": {
      cursor: "not-allowed !important",
   },
   "& .MuiIconButton-root.Mui-disabled": {
      cursor: "not-allowed !important",
   },
   "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root": {
      minHeight: 48,
      height: 48,
      maxHeight: 48,
      backgroundColor: "#ffffff",
   },
   "& .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: `${lightOutline} !important`,
      borderWidth: "1px !important",
   },
   "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-root:hover .MuiPickersOutlinedInput-notchedOutline":
   {
      borderColor: `${lightOutlineHover} !important`,
   },
   "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline":
   {
      borderColor: `${lightOutlineFocus} !important`,
      borderWidth: "1px !important",
   },
   "[data-theme='dark'] &": {
      color: "#ffffff",
   },
   "[data-theme='dark'] & .MuiOutlinedInput-root, [data-theme='dark'] & .MuiPickersOutlinedInput-root": {
      backgroundColor: "#1e222a",
   },
   "[data-theme='dark'] & .MuiOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiPickersOutlinedInput-notchedOutline":
   {
      borderColor: `${darkOutline} !important`,
   },
   "[data-theme='dark'] & .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiPickersOutlinedInput-root:hover .MuiPickersOutlinedInput-notchedOutline":
   {
      borderColor: `${darkOutline} !important`,
   },
   "[data-theme='dark'] & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiPickersOutlinedInput-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline":
   {
      borderColor: `${darkOutline} !important`,
      borderWidth: "1px !important",
   },
   "& .MuiOutlinedInput-input": { fontSize: 14, color: "#0f172a" },
   "& .MuiInputLabel-root": { fontSize: 14, color: "#475569" },
   "& .MuiInputLabel-root.Mui-focused": {
      color: "#2563eb !important",
   },
   "& .MuiPickersSectionList-root": { color: "#0f172a", fontSize: 14 },
   "& .MuiPickersSectionList-section": { color: "#0f172a", fontSize: 14 },
   "& .MuiPickersSectionList-sectionContent": { color: "#0f172a", fontSize: 14 },
   "& .MuiPickersInputBase-root": { color: "#0f172a", fontSize: 14 },
   "& .MuiPickersSectionList-section.Mui-selected, & .MuiPickersSectionList-section[aria-selected='true']": {
      backgroundColor: "rgba(37, 99, 235, 0.14)",
      color: "#0f172a !important",
   },
   "& .MuiPickersSectionList-section.Mui-selected .MuiTypography-root, & .MuiPickersSectionList-section[aria-selected='true'] .MuiTypography-root":
   {
      color: "#0f172a !important",
   },
   "[data-theme='dark'] & .MuiOutlinedInput-input": { color: "#ffffff" },
   "[data-theme='dark'] & .MuiInputLabel-root": { color: "#ffffff" },
   "[data-theme='dark'] & .MuiInputLabel-root.Mui-focused": {
      color: "#ffffff !important",
   },
   "[data-theme='dark'] & .MuiPickersSectionList-root": { color: "#ffffff" },
   "[data-theme='dark'] & .MuiPickersSectionList-section": { color: "#ffffff" },
   "[data-theme='dark'] & .MuiPickersSectionList-sectionContent": { color: "#ffffff" },
   "[data-theme='dark'] & .MuiPickersInputBase-root": { color: "#ffffff" },
   "[data-theme='dark'] & .MuiPickersSectionList-section.Mui-selected, [data-theme='dark'] & .MuiPickersSectionList-section[aria-selected='true']": {
      backgroundColor: "rgba(82, 82, 82, 0.35)",
      color: "#ffffff !important",
   },
   "[data-theme='dark'] & .MuiPickersSectionList-section.Mui-selected .MuiTypography-root, [data-theme='dark'] & .MuiPickersSectionList-section[aria-selected='true'] .MuiTypography-root":
   {
      color: "#ffffff !important",
   },
} as const;

const sharedSlotProps = {
   openPickerButton: {
      sx: {
         color: "#475569",
         "[data-theme='dark'] &": { color: "#ffffff" },
      },
   },
   openPickerIcon: {
      sx: {
         color: "#475569",
         fill: "currentColor",
         "[data-theme='dark'] &": { color: "#ffffff" },
      },
   },
   day: {
      sx: {
         color: "#0f172a",
         "&.Mui-disabled": {
            color: "#94a3b8 !important",
            opacity: 0.5,
         },
         "&.Mui-selected": {
            color: "#ffffff",
            backgroundColor: "#004f9e",
         },
         "&:hover": {
            backgroundColor: "rgba(15, 23, 42, 0.06)",
         },
         "& .MuiTypography-root": {
            color: "inherit",
         },
         "[data-theme='dark'] &": {
            color: "#ffffff",
         },
         "[data-theme='dark'] &.Mui-selected": {
            color: "#ffffff",
            backgroundColor: "rgba(0, 79, 158, 0.35)",
         },
         "[data-theme='dark'] &:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.08)",
         },
      },
   },
   toolbar: {
      sx: {
         color: "#0f172a",
         "& .MuiTypography-root": { color: "#0f172a" },
         "& .MuiPickersToolbarText-root": { color: "#0f172a" },
         "[data-theme='dark'] &": { color: "#ffffff" },
         "[data-theme='dark'] & .MuiTypography-root": { color: "#ffffff" },
         "[data-theme='dark'] & .MuiPickersToolbarText-root": { color: "#ffffff" },
      },
   },
   actionBar: {
      sx: {
         "& .MuiButton-root": {
            color: "#004f9e",
         },
         "[data-theme='dark'] & .MuiButton-root": {
            color: "#ffffff",
         },
      },
   },
   popper: {
      disablePortal: true,
      sx: {
         zIndex: 1600,
      },
   },
   desktopPaper: {
      className: "rounded-md shadow-lg bg-white text-slate-900 dark:bg-[#272b34] dark:text-white",
      sx: calendarPaperSx,
   },
   mobilePaper: {
      className: "rounded-md shadow-lg bg-white text-slate-900 dark:bg-[#272b34] dark:text-white",
      sx: calendarPaperSx,
   },
} as const;

export function getDatePickerSlotProps(fieldWidth: DatePickerFieldWidth = "small") {
   return {
      ...sharedSlotProps,
      textField: {
         size: "medium" as const,
         className: buildTextFieldClassName(fieldWidth),
         sx: { ...textFieldSxBase },
      },
   };
}

export type AlpacDatePickerSlotPropsBundle = ReturnType<typeof getDatePickerSlotProps>;

export const datePickerSlotProps = getDatePickerSlotProps("small");

function isPlainObjectSx(sx: unknown): sx is Record<string, unknown> {
   return typeof sx === "object" && sx !== null && !Array.isArray(sx);
}

type TextFieldSlotObject = Record<string, unknown>;

function asTextFieldSlotObject(value: unknown): TextFieldSlotObject | null {
   if (value === null || value === undefined) return null;
   if (typeof value === "function") return null;
   if (typeof value !== "object") return null;
   return value as TextFieldSlotObject;
}

export function mergeAlpacDatePickerSlotProps(
   base: AlpacDatePickerSlotPropsBundle,
   override?: MuiSlotProps | null,
): MuiSlotProps {
   if (!override) {
      return base as MuiSlotProps;
   }

   const ut = override.textField;
   const btObj = asTextFieldSlotObject(base.textField) ?? {};

   let mergedTextField: MuiSlotProps["textField"];

   if (ut === undefined) {
      mergedTextField = base.textField as MuiSlotProps["textField"];
   } else if (typeof ut === "function") {
      mergedTextField = ut;
   } else {
      const utObj = asTextFieldSlotObject(ut) ?? {};
      const btClass = typeof btObj.className === "string" ? btObj.className : "";
      const utClass = typeof utObj.className === "string" ? utObj.className : "";
      const classNameMerged = [btClass, utClass].filter(Boolean).join(" ");

      const sxMerged =
         typeof utObj.sx === "function"
            ? utObj.sx
            : {
               ...(isPlainObjectSx(btObj.sx) ? btObj.sx : {}),
               ...(isPlainObjectSx(utObj.sx) ? utObj.sx : {}),
            };

      mergedTextField = {
         ...btObj,
         ...utObj,
         ...(classNameMerged ? { className: classNameMerged } : {}),
         sx: sxMerged,
      } as MuiSlotProps["textField"];
   }

   return {
      ...base,
      ...override,
      textField: mergedTextField,
   } as MuiSlotProps;
}
