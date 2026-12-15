const CONTRACT_NUMBER_PADDING = 4;

/**
 * Genera el siguiente número de contrato con el formato `CT-AAAA-0001`.
 *
 * Se calcula en el cliente mientras el backend no lo genere. Cuando exista el
 * endpoint, el número debería venir del servidor para evitar duplicados entre
 * equipos.
 */
export const buildContractNumber = (
  existingNumbers: string[],
  year: number = new Date().getFullYear(),
): string => {
  const prefix = `CT-${year}-`;

  const highest = existingNumbers
    .filter((value) => value?.startsWith(prefix))
    .map((value) => Number.parseInt(value.slice(prefix.length), 10))
    .filter((value) => Number.isFinite(value))
    .reduce((max, value) => Math.max(max, value), 0);

  return `${prefix}${String(highest + 1).padStart(
    CONTRACT_NUMBER_PADDING,
    "0",
  )}`;
};
