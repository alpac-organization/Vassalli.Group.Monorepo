import type { TimePickerProps as MuiTimePickerProps } from "@mui/x-date-pickers/TimePicker";
import type { TimePickerFieldWidth } from "./time-picker.types";

type MuiSlotProps = NonNullable<MuiTimePickerProps["slotProps"]>;

type TimePickerSlotPropsOptions = {
  fieldWidth: TimePickerFieldWidth;
  id: string;
  error: boolean;
  required: boolean;
};

const LIGHT_COLORS = {
  background: "#ffffff",
  fieldBg: "#ffffff",
  border: "#c2ccd9",
  fieldBorder: "#c2ccd9",
  fieldBorderHover: "#94a3b8",
  fieldBorderFocus: "#2563eb",
  text: "#0f172a",
  icon: "#475569",
  disabledText: "#94a3b8",
} as const;

const DARK_COLORS = {
  background: "#272b34",
  fieldBg: "#1e222a",
  border: "#3e4451",
  fieldBorder: "oklch(44.6% 0.043 257.281)",
  text: "#ffffff",
  disabledText: "#94a3b8",
} as const;

const FIELD_WIDTH_CLASS: Record<TimePickerFieldWidth, string> = {
  small: "w-full max-w-[156px] sm:w-[156px]",
  medium: "w-full max-w-[220px] sm:w-[220px]",
  large: "w-full min-w-0 flex-1 max-w-none",
};

const fieldSx = {
  color: LIGHT_COLORS.text,
  fontSize: 14,
  "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root": {
    height: 48,
    color: LIGHT_COLORS.text,
    backgroundColor: LIGHT_COLORS.fieldBg,
  },
  "& .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-notchedOutline": {
    borderColor: `${LIGHT_COLORS.fieldBorder} !important`,
    borderWidth: "1px !important",
  },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-root:hover .MuiPickersOutlinedInput-notchedOutline": {
    borderColor: `${LIGHT_COLORS.fieldBorderHover} !important`,
    borderWidth: "1px !important",
  },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline": {
    borderColor: `${LIGHT_COLORS.fieldBorderFocus} !important`,
    borderWidth: "1px !important",
  },
  "& .MuiInputLabel-root, & .MuiOutlinedInput-input, & .MuiPickersSectionList-root, & .MuiPickersSectionList-section, & .MuiPickersSectionList-sectionContent, & .MuiPickersInputBase-root":
    {
      color: LIGHT_COLORS.text,
      fontSize: 14,
    },
  "& .MuiInputLabel-root.Mui-focused": {
    color: `${LIGHT_COLORS.fieldBorderFocus} !important`,
  },
  "& .MuiSvgIcon-root, & .MuiIconButton-root": {
    color: LIGHT_COLORS.icon,
  },
  "& .MuiPickersSectionList-section.Mui-selected, & .MuiPickersSectionList-section[aria-selected='true']":
    {
      backgroundColor: "rgba(37, 99, 235, 0.14)",
      color: `${LIGHT_COLORS.text} !important`,
    },
  "& .MuiInputBase-root.Mui-disabled, & .MuiInputBase-input.Mui-disabled, & .MuiIconButton-root.Mui-disabled":
    {
      cursor: "not-allowed !important",
    },
  "[data-theme='dark'] &": {
    color: DARK_COLORS.text,
  },
  "[data-theme='dark'] & .MuiOutlinedInput-root, [data-theme='dark'] & .MuiPickersOutlinedInput-root": {
    color: DARK_COLORS.text,
    backgroundColor: DARK_COLORS.fieldBg,
  },
  "[data-theme='dark'] & .MuiOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiPickersOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiPickersOutlinedInput-root:hover .MuiPickersOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline, [data-theme='dark'] & .MuiPickersOutlinedInput-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline":
    {
      borderColor: `${DARK_COLORS.fieldBorder} !important`,
      borderWidth: "1px !important",
    },
  "[data-theme='dark'] & .MuiInputLabel-root, [data-theme='dark'] & .MuiOutlinedInput-input, [data-theme='dark'] & .MuiPickersSectionList-root, [data-theme='dark'] & .MuiPickersSectionList-section, [data-theme='dark'] & .MuiPickersSectionList-sectionContent, [data-theme='dark'] & .MuiPickersInputBase-root":
    {
      color: DARK_COLORS.text,
    },
  "[data-theme='dark'] & .MuiInputLabel-root.Mui-focused": {
    color: `${DARK_COLORS.text} !important`,
  },
  "[data-theme='dark'] & .MuiSvgIcon-root, [data-theme='dark'] & .MuiIconButton-root": {
    color: DARK_COLORS.text,
  },
  "[data-theme='dark'] & .MuiPickersSectionList-section.Mui-selected, [data-theme='dark'] & .MuiPickersSectionList-section[aria-selected='true']":
    {
      backgroundColor: "rgba(82, 82, 82, 0.35)",
      color: `${DARK_COLORS.text} !important`,
    },
} as const;

const paperSx = {
  width: 204,
  maxWidth: "calc(100vw - 16px)",
  bgcolor: LIGHT_COLORS.background,
  color: LIGHT_COLORS.text,
  border: `1px solid ${LIGHT_COLORS.border}`,
  overflow: "hidden",
  "& .MuiPickersLayout-root": {
    width: "100%",
    gridTemplateColumns: "minmax(0, 1fr)",
  },
  "& .MuiPickersLayout-contentWrapper": {
    gridColumn: "1 !important",
    minWidth: 0,
    alignItems: "center",
  },
  "& .MuiPickersLayout-actionBar": {
    gridColumn: "1 !important",
    display: "flex",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 1,
    px: 1,
    boxSizing: "border-box",
  },
  "& .MuiMenuItem-root": {
    color: LIGHT_COLORS.text,
    fontSize: 14,
  },
  "& .MuiMenuItem-root.Mui-disabled": {
    color: `${LIGHT_COLORS.disabledText} !important`,
    opacity: 0.5,
  },
  "& .MuiMenuItem-root.Mui-selected": {
    color: "#ffffff !important",
    backgroundColor: "#004f9e",
  },
  "& .MuiMenuItem-root:hover": {
    backgroundColor: "rgba(15, 23, 42, 0.06)",
  },
  "& .MuiMultiSectionDigitalClock-root": {
    width: "100% !important",
    maxWidth: "100%",
    minWidth: 0,
    justifyContent: "center",
  },
  "& .MuiMultiSectionDigitalClockSection-root": {
    flex: "0 0 56px",
    "&::-webkit-scrollbar": { width: 6 },
    "&::-webkit-scrollbar-track": { background: "transparent" },
    "&::-webkit-scrollbar-thumb": {
      background: "#cbd5e1",
      borderRadius: 3,
    },
    "&::-webkit-scrollbar-thumb:hover": { background: "#94a3b8" },
  },
  "& .MuiPickersToolbar-root, & .MuiTimePickerToolbar-root, & .MuiTimePickerToolbar-hourMinuteLabel":
    {
      color: LIGHT_COLORS.text,
      alignItems: "center",
    },
  "& .MuiPickersToolbar-title, & .MuiPickersToolbarText-root, & .MuiPickersToolbarText-root.Mui-selected, & .MuiTimePickerToolbar-hourMinuteLabel .MuiButtonBase-root, & .MuiTimePickerToolbar-separator, & .MuiClockNumber-root, & .MuiClockNumber-root.Mui-selected, & .MuiClock-amButton, & .MuiClock-pmButton, & .MuiPickersArrowSwitcher-button, & .MuiDialogActions-root .MuiButton-root, & .MuiPickersLayout-actionBar .MuiButton-root":
    {
      color: `${LIGHT_COLORS.text} !important`,
    },
  "& .MuiClock-clock": {
    backgroundColor: "rgba(15, 23, 42, 0.06)",
  },
  "& .MuiClockNumber-root.Mui-disabled": {
    color: "rgba(15, 23, 42, 0.35) !important",
  },
  "[data-theme='dark'] &": {
    bgcolor: DARK_COLORS.background,
    color: DARK_COLORS.text,
    border: `1px solid ${DARK_COLORS.border}`,
  },
  "[data-theme='dark'] & .MuiMenuItem-root": {
    color: DARK_COLORS.text,
  },
  "[data-theme='dark'] & .MuiMenuItem-root.Mui-selected": {
    color: `${DARK_COLORS.text} !important`,
    backgroundColor: "rgba(0, 79, 158, 0.35)",
  },
  "[data-theme='dark'] & .MuiMenuItem-root:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  "[data-theme='dark'] & .MuiMultiSectionDigitalClockSection-root": {
    "&::-webkit-scrollbar-thumb": {
      background: "#475569",
    },
    "&::-webkit-scrollbar-thumb:hover": { background: "#64748b" },
  },
  "[data-theme='dark'] & .MuiPickersToolbar-root, [data-theme='dark'] & .MuiTimePickerToolbar-root, [data-theme='dark'] & .MuiTimePickerToolbar-hourMinuteLabel":
    {
      color: DARK_COLORS.text,
    },
  "[data-theme='dark'] & .MuiPickersToolbar-title, [data-theme='dark'] & .MuiPickersToolbarText-root, [data-theme='dark'] & .MuiPickersToolbarText-root.Mui-selected, [data-theme='dark'] & .MuiTimePickerToolbar-hourMinuteLabel .MuiButtonBase-root, [data-theme='dark'] & .MuiTimePickerToolbar-separator, [data-theme='dark'] & .MuiClockNumber-root, [data-theme='dark'] & .MuiClockNumber-root.Mui-selected, [data-theme='dark'] & .MuiClock-amButton, [data-theme='dark'] & .MuiClock-pmButton, [data-theme='dark'] & .MuiPickersArrowSwitcher-button, [data-theme='dark'] & .MuiDialogActions-root .MuiButton-root, [data-theme='dark'] & .MuiPickersLayout-actionBar .MuiButton-root":
    {
      color: `${DARK_COLORS.text} !important`,
    },
  "[data-theme='dark'] & .MuiClock-clock": {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  "[data-theme='dark'] & .MuiClockNumber-root.Mui-disabled": {
    color: "rgba(255, 255, 255, 0.35) !important",
  },
} as const;

const mobilePaperSx = {
  ...paperSx,
  "& .MuiTimePickerToolbar-root": {
    width: "100%",
    alignItems: "center",
    boxSizing: "border-box",
  },
  "& .MuiTimePickerToolbar-hourMinuteLabel": {
    width: "100%",
    justifyContent: "center",
  },
  "& .MuiPickersLayout-actionBar, & .MuiDialogActions-root": {
    gridColumn: "2 !important",
    display: "flex",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 1,
    px: 0,
    boxSizing: "border-box",
    "& .MuiButton-root": {
      color: `${LIGHT_COLORS.text} !important`,
      minWidth: "auto",
      mx: 0,
      px: 1,
    },
  },
  "[data-theme='dark'] & .MuiPickersLayout-actionBar .MuiButton-root, [data-theme='dark'] & .MuiDialogActions-root .MuiButton-root": {
    color: `${DARK_COLORS.text} !important`,
  },
} as const;
export function getTimePickerSlotProps({
  fieldWidth,
  id,
  error,
  required,
}: TimePickerSlotPropsOptions): MuiSlotProps {
  return {
    textField: {
      id,
      error,
      required,
      size: "medium",
      className: FIELD_WIDTH_CLASS[fieldWidth],
      sx: fieldSx,
    },
    openPickerButton: {
      sx: {
        color: LIGHT_COLORS.icon,
        "[data-theme='dark'] &": { color: DARK_COLORS.text },
      },
    },
    openPickerIcon: {
      sx: {
        color: LIGHT_COLORS.icon,
        fill: "currentColor",
        "[data-theme='dark'] &": { color: DARK_COLORS.text },
      },
    },
    toolbar: {
      sx: {
        color: LIGHT_COLORS.text,
        "& .MuiTypography-root, & .MuiPickersToolbarText-root": {
          color: `${LIGHT_COLORS.text} !important`,
        },
        "[data-theme='dark'] &": {
          color: DARK_COLORS.text,
        },
        "[data-theme='dark'] & .MuiTypography-root, [data-theme='dark'] & .MuiPickersToolbarText-root": {
          color: `${DARK_COLORS.text} !important`,
        },
      },
    },
    actionBar: {
      sx: {
        display: "flex",
        width: "100%",
        justifyContent: "center",
        alignItems: "center",
        gap: 1,
        px: 1,
        boxSizing: "border-box",
        "& .MuiButton-root": {
          color: "#004f9e",
          minWidth: "auto",
          mx: 0,
          px: 1,
        },
        "[data-theme='dark'] & .MuiButton-root": {
          color: DARK_COLORS.text,
        },
      },
    },
    popper: {
      disablePortal: true,
      sx: { zIndex: 1600 },
    },
    desktopPaper: {
      className: "rounded-md shadow-lg",
      sx: paperSx,
    },
    mobilePaper: {
      className: "rounded-md shadow-lg",
      sx: mobilePaperSx,
    },
  };
}
