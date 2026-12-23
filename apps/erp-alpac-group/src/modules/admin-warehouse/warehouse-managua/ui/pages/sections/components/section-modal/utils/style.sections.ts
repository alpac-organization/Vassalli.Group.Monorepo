import { FORM_INPUT_CLASS_NAME as inputClassName, FORM_LABEL_CLASS_NAME as labelClassName } from "@app/shared/constants";
export { inputClassName, labelClassName };
export const dropdownClassName = `${inputClassName} focus:border-blue-600! focus:ring-2! focus:ring-green-50/50!`;

export const overflowAccordionTransition = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const parseDecimal = (value: unknown) => {
  const trimmed = String(value ?? "").trim();
  return trimmed ? parseFloat(trimmed.replace(/,/g, "")) : undefined;
};
