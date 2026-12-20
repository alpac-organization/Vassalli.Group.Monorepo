import { useContext, useMemo, type ReactNode } from "react";
import { ThemeProvider as MuiThemeProvider, createTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { ThemeContext } from "./theme-provider";

export type DatePickerProviderProps = {
  children: ReactNode;
  adapterLocale?: string;
};

export function DatePickerProvider({
  children,
  adapterLocale = "es",
}: DatePickerProviderProps) {
  dayjs.locale(adapterLocale);
  const themeContext = useContext(ThemeContext);
  const mode = themeContext?.theme ?? "dark";

  const muiPickersTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
        },
        typography: {
          fontFamily: '"Open Sans", "Geist", "Roboto", "Segoe UI", Arial, sans-serif',
        },
      }),
    [mode],
  );

  return (
    <MuiThemeProvider theme={muiPickersTheme}>
      <LocalizationProvider
        dateAdapter={AdapterDayjs}
        adapterLocale={adapterLocale}
        localeText={{
          datePickerToolbarTitle: "Seleccionar fecha",
          timePickerToolbarTitle: "Seleccionar hora",
          okButtonLabel: "Aceptar",
          cancelButtonLabel: "Cancelar",
        }}
      >
        {children}
      </LocalizationProvider>
    </MuiThemeProvider>
  );
}
