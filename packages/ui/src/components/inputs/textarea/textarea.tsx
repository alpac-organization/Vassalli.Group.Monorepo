import { forwardRef, useId } from "react";

import type { TextareaProps } from "./textarea.types";

const EXPLICIT_DARK_BG_RE =
   /(?:^|\s)bg-(?:\[#(?:0|1|2|3)|slate-[789]|neutral-[789]|gray-[789]|zinc-[789]|black)/;

function normalizeTextareaClassName(className?: string): string {
   if (!className) return "";
   if (EXPLICIT_DARK_BG_RE.test(className)) return className;
   return className.replace(
      /(^|\s)text-white!?(\s|$)/g,
      "$1text-slate-900! dark:text-white!$2",
   );
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
   (
      { label, labelClassName, error, className, id: idProp, isRequired, enableCharacterCount, maxLength = 500, ...rest },
      ref,
   ) => {

      const generatedId = useId();
      const textareaId = idProp ?? generatedId;
      const valueLength = String(rest.value ?? "").length;

      return (
         <div className="flex w-full max-w-full flex-col gap-1.5 box-border">
            {label ? (
               <label
                  htmlFor={textareaId}
                  className={`ml-0.5 text-[14px] font-medium ${labelClassName || "text-slate-600 dark:text-slate-300"}`}
               >
                  {label}
                  {isRequired && (
                     <span className="text-red-500 dark:text-red-400 ml-1 font-bold">
                        *
                     </span>
                  )}
               </label>
            ) : null}

            <textarea
               ref={ref}
               {...rest}
               id={textareaId}
               className={`
                  w-full box-border rounded-[10px] border bg-white text-slate-900 py-2.5 px-4 text-[14px] outline-none transition-all resize-none
                  placeholder:text-slate-400 md:text-[15px]
                  focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 dark:focus:border-blue-500 dark:focus:ring-blue-500/20
                  disabled:cursor-not-allowed disabled:bg-slate-100 dark:disabled:bg-slate-800/50
                  dark:bg-[#272b34] dark:text-white dark:placeholder:text-slate-400
                  ${error ? "border-red-400 ring-red-50 dark:border-red-500" : "border-ui-border hover:border-ui-border-hover"}
                  ${normalizeTextareaClassName(className)}               
               `}
               maxLength={maxLength}
            />
            <div className="flex flex-row gap-4 items-center">
               {enableCharacterCount ? (
                  <span className="ml-1 mt-0.5 text-xs font-medium text-slate-500 dark:text-gray-400">
                     Carácteres restantes {maxLength - valueLength} / {maxLength} {error ? ":" : ""}
                  </span>
               ) : null}
               {error ? (
                  <span className="ml-1 mt-0.5 text-[13px] font-medium text-red-500 dark:text-red-400">
                     {error}
                  </span>
               ) : null}
            </div>

         </div>
      );
   },
);

Textarea.displayName = "Textarea";
