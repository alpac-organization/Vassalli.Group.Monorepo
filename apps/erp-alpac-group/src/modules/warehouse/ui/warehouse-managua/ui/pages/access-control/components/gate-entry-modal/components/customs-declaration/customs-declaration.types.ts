import type {
  FieldErrors,
  UseFormClearErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import type { GateEntryFormValues } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/gate-entry-modal/types/gate-entry-modal.types";

export type CustomsDeclarationProps = {
  register: UseFormRegister<GateEntryFormValues>;
  errors: FieldErrors<GateEntryFormValues>;
  setValue: UseFormSetValue<GateEntryFormValues>;
  clearErrors: UseFormClearErrors<GateEntryFormValues>;
};
