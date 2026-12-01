import { useMemo } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Dropdown } from "@alpac/design-system";
import type { CatalogItem } from "@app/modules/payroll/domain/ApiContract/Responses/permission-responses/get-permission-forms";
import {
  POLICY_PERMIT_TYPES,
  dropdownClassName,
  labelClassName,
} from "@app/modules/payroll/ui/pages/permission-policies/components/new-permission-policy-modal/constants/permission-policy-form.constants";
import type { PermissionPolicyFormValues } from "@app/modules/payroll/ui/pages/permission-policies/components/new-permission-policy-modal/types/permission-policy-form.types";

type PolicyIdentityFieldsProps = {
  permitTypes: CatalogItem[];
};

export function PolicyIdentityFields({
  permitTypes,
}: PolicyIdentityFieldsProps) {
  const { control } = useFormContext<PermissionPolicyFormValues>();

  const permitApplicationType = useWatch({
    control,
    name: "permit_application_type",
  });

  const permitTypeOptions = useMemo(
    () =>
      permitTypes
        .filter(
          (item) =>
            POLICY_PERMIT_TYPES.has(item.name) ||
            item.name === permitApplicationType,
        )
        .map((item) => ({
          label: item.label,
          value: item.name,
        })),
    [permitApplicationType, permitTypes],
  );

  return (
    <Controller
      name="permit_application_type"
      control={control}
      rules={{ required: "Seleccione el tipo de permiso" }}
      render={({ field, fieldState }) => (
        <Dropdown
          label="Tipo de permiso"
          appearance="dark"
          placeholder="Seleccione un tipo"
          value={field.value}
          onChange={(value) => {
            field.onChange(value);
          }}
          options={permitTypeOptions}
          isRequired
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={dropdownClassName}
          error={fieldState.error?.message}
          errorVariant="tooltip"
        />
      )}
    />
  );
}
