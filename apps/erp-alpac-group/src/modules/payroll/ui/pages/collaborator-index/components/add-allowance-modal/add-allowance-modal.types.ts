import type { Allowance } from "../add-allowance-form/add-allowance-form.types";

export type AddAllowanceModalProps = {
   isOpen: boolean;
   initialValues?: Allowance[];
   title?: string;
   description?: string;
   submitLabel?: string;
   allowEmpty?: boolean;
   isSubmitting?: boolean;
   onClose: () => void;
   onSubmit: (data: Allowance[]) => void;
};