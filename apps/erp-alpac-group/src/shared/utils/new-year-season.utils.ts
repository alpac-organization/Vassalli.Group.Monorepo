import { useEffect, useState } from "react";

/**
 * Ventana de la decoración de Año Nuevo (hora local del dispositivo):
 * inicia el 29/12/2026 a las 00:00:00 y finaliza al terminar el 02/01/2027
 * (límite exclusivo: 03/01/2027 a las 00:00:00).
 */
const NEW_YEAR_START = new Date(2026, 11, 29, 0, 0, 0, 0).getTime();
const NEW_YEAR_END_EXCLUSIVE = new Date(2027, 0, 3, 0, 0, 0, 0).getTime();

export const isNewYearDecorationActive = (date: Date = new Date()): boolean => {
  const time = date.getTime();
  return time >= NEW_YEAR_START && time < NEW_YEAR_END_EXCLUSIVE;
};

export const getNewYearGreeting = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  if (year === 2026 && month === 11 && day === 31) {
    return "Brindemos por el 2027";
  }

  if (year === 2027 && month === 0) {
    return "¡Bienvenido 2027!";
  }

  return "Rumbo al 2027";
};

interface NewYearSeasonState {
  active: boolean;
  greeting: string;
}

const readSeasonState = (date: Date = new Date()): NewYearSeasonState => ({
  active: isNewYearDecorationActive(date),
  greeting: getNewYearGreeting(date),
});

/**
 * Sincroniza la decoración y el saludo por si la pantalla queda abierta
 * al momento en que cambia el día o termina la ventana de Año Nuevo.
 */
export const useNewYearSeason = (): NewYearSeasonState => {
  const [state, setState] = useState(readSeasonState);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const next = readSeasonState();
      setState((prev) =>
        prev.active === next.active && prev.greeting === next.greeting ? prev : next,
      );
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, []);

  return state;
};

export const useNewYearDecorationActive = (): boolean => {
  return useNewYearSeason().active;
};
