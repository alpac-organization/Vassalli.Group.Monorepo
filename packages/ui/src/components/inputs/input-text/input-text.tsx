import { forwardRef, useId, useRef, useState } from "react";
import { Check, Pencil } from "lucide-react";

import { ErrorTooltip } from "../shared/error-tooltip";
import { InputProps } from "./input-text.types";

const EXPLICIT_DARK_BG_RE =
  /(?:^|\s)bg-(?:\[#(?:0|1|2|3)|slate-[789]|neutral-[789]|gray-[789]|zinc-[789]|black)/;

function normalizeInputClassName(className?: string): string {
  if (!className) return "";
  if (EXPLICIT_DARK_BG_RE.test(className)) return className;
  return className.replace(
    /(^|\s)text-white!?(\s|$)/g,
    "$1text-slate-900! dark:text-white!$2",
  );
}

export const InputText = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      labelClassName,
      error,
      icon,
      className,
      isPassword,
      type,
      editable = false,
      disabled = false,
      isRequired,
      errorVariant = "text",
      prefixNode,
      prefixClassName,
      suffix,
      suffixClassName,
      ...rest
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const generatedId = useId();
    const inputId = rest.id ?? generatedId;
    const fieldRef = useRef<HTMLDivElement>(null);

    const inputType = isPassword ? (showPassword ? "text" : "password") : type;    
    const isInputDisabled = Boolean(disabled) || (editable && !isEditing);

    return (
      <div className="flex flex-col gap-1.5 w-full max-w-full box-border">
        {label && (
          <label
            htmlFor={inputId}
            className={`text-[14px] font-medium ml-0.5 ${labelClassName || "text-slate-600 dark:text-slate-200"}`}
          >
            {label}
            {isRequired && (
              <span className="text-red-500 dark:text-red-400 ml-1 font-bold">
                *
              </span>
            )}
          </label>
        )}

        <div className="flex items-center gap-2">
          <div
            className={`relative w-full isolate ${disabled ? "opacity-60" : ""}`}
            ref={fieldRef}
          >
            {icon && (
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                {icon}
              </div>
            )}

            <input
              ref={ref}
              id={inputId}
              {...rest}
              disabled={isInputDisabled}
              aria-disabled={isInputDisabled}
              type={inputType}
              className={`
                 w-full box-border bg-white text-slate-900 dark:bg-[#1e222a] dark:text-white border rounded-[10px] outline-none transition-all
                 h-12 md:h-12 
                 py-2 md:py-2.5
                 text-[14px] md:text-[16px]                  
                 ${prefixNode || icon ? "pl-11 md:pl-12" : "pl-4"}
                 ${suffix || isPassword ? "pr-11 md:pr-12" : "pr-4"}
                 ${isInputDisabled ? "cursor-not-allowed" : ""}
                 placeholder:text-slate-400 dark:placeholder:text-slate-400
                 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 dark:focus:border-blue-500 dark:focus:ring-blue-500/20
                 disabled:bg-slate-100 disabled:cursor-not-allowed disabled:hover:border-ui-border
                 dark:disabled:bg-slate-800/50 dark:disabled:hover:border-ui-border
                 ${error ? "border-red-400 ring-red-50 dark:border-red-500" : "border-ui-border hover:border-ui-border-hover"}                
                 ${normalizeInputClassName(className)}
              `}
            />

            {suffix && (
               <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 ${suffixClassName ?? "text-slate-400"}`}>
                  {suffix}
               </div>
            )}

            {prefixNode && (
               <div className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 ${prefixClassName ?? "text-slate-400"}`}>
                  {prefixNode}
               </div>
            )}

            {isPassword && (
              <button
                type="button"
                disabled={disabled}
                aria-disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  setShowPassword(!showPassword);
                }}
                className={`absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 transition-colors ${
                  disabled
                    ? "cursor-not-allowed opacity-60"
                    : "hover:text-blue-500"
                }`}
              >
                {showPassword ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                    />
                  </svg>
                )}
              </button>
            )}

            {error && errorVariant === "tooltip" && (
              <ErrorTooltip message={error} anchorRef={fieldRef} />
            )}
          </div>

          {editable && (
            <button
              type="button"
              disabled={disabled}
              aria-disabled={disabled}
              onClick={() => {
                if (disabled) return;
                setIsEditing(!isEditing);
              }}
              title={isEditing ? "Guardar cambios" : "Editar campo"}
              className={`shrink-0 h-12 w-12 flex items-center justify-center rounded-[10px] border transition-colors duration-200 ${
                disabled
                  ? "cursor-not-allowed opacity-60 bg-slate-100 border-ui-border text-slate-400 dark:bg-slate-800/50 dark:text-slate-500"
                  : isEditing
                    ? "bg-blue-50 border-blue-400 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/15 dark:border-blue-500/40 dark:text-blue-400 dark:hover:bg-blue-500/25"
                    : "bg-white border-ui-border text-slate-500 hover:text-blue-600 hover:border-blue-500 hover:bg-slate-50 dark:bg-[#1e222a] dark:text-slate-300 dark:hover:text-blue-400 dark:hover:border-blue-500 dark:hover:bg-slate-800"
              }`}
            >
              {isEditing ? <Check size={20} /> : <Pencil size={20} />}
            </button>
          )}
        </div>

        {error && errorVariant === "text" && (
          <span className="text-xs text-red-500 dark:text-red-400 font-medium ml-1 mt-0.5">
            {error}
          </span>
        )}
      </div>
    );
  },
);

InputText.displayName = "InputText";
