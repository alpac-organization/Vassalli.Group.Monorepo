import type { CreatePermissionRequestBase } from "@app/modules/payroll/domain/ApiContract/Requests/permission-requests/create-permission-request";
import type { PermissionRequestFormValues } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/types/permission-form.types";
import { PERMISSION_TYPE_TO_ENUM_VALUE } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/types/new-permissionFormProps";
import { isLeavePermissionType } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/types/permission.types";
import { PermitFamilyRelationshipEnum } from "@app/modules/applications/domain/enums/permit-family-relationship.enum";
import type { ImageOutput } from "@app/shared/components/image-uploader/image-uploader.types";
import { formatTimeToApi } from "@app/shared/utils/string.utils";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

function mapImagesForPayload(images: ImageOutput[] | undefined) {
  return (images ?? []).map((image) => ({
    image_base64: image.base64,
    content_type: image.contentType,
  }));
}

interface PayloadContext {
   companyId: string;
   moduleCode: string;
   identificationNumber: string;
   channel: number;
   timeFormatType: string;
   isSameDay: boolean;
   payrollId: string;
}

export const generatePermissionPayload = (
   values: PermissionRequestFormValues,
   context: PayloadContext,
): CreatePermissionRequestBase => {
   const {
      companyId,
      moduleCode,
      identificationNumber,
      channel,
      timeFormatType,
      isSameDay,
      payrollId,
   } = context;

   const minHoursToFullDay = 5;

   const convertToIsoUtcZ = (date?: dayjs.ConfigType) => {
      const ymd = dayjs(date).format("YYYY-MM-DD");
      return ymd;
   };

   const startDate = dayjs(values.start_date);
   const endDate = dayjs(values.end_date);

   const hoursDiff = (() => {
      if (timeFormatType === "rangeOfHours" && values.start_time && values.end_time) {
         const startT = dayjs(`1970-01-01 ${values.start_time}`);
         const endT = dayjs(`1970-01-01 ${values.end_time}`);
         if (startT.isValid() && endT.isValid()) {
            return endT.diff(startT, "hour", true);
         }
      }
      return startDate && endDate ? endDate.diff(startDate, "hour", true) : 0;
   })();

   const isFullDay = () => {
      if (timeFormatType === "fullDay" && isSameDay) return true;
      if (
         timeFormatType === "halfDay" &&
         isSameDay &&
         hoursDiff > minHoursToFullDay
      )
         return true;
      if (
         timeFormatType === "rangeOfHours" &&
         isSameDay &&
         hoursDiff > minHoursToFullDay
      )
         return true;
      return false;
   };

   const payload: CreatePermissionRequestBase = {
      company_id: companyId,
      module_code: moduleCode,
      channel,
      identification_number: identificationNumber.trim(),
      permit_application_type: PERMISSION_TYPE_TO_ENUM_VALUE[values.type],
      description: values.description.trim(),
      payroll_id: payrollId.trim(),
   };

   if (values.type === "Vacation") {

      payload.permit_application_vacation = {
         start_date: convertToIsoUtcZ(values.start_date),
         end_date: convertToIsoUtcZ(values.end_date),
         start_time:
            timeFormatType === "rangeOfHours"
               ? formatTimeToApi(values.start_time)
               : null,
         end_time:
            timeFormatType === "rangeOfHours"
               ? formatTimeToApi(values.end_time)
               : null,
         is_full_day: isFullDay(),
         is_it_midday:
            timeFormatType === "halfDay" &&
            isSameDay &&
            hoursDiff <= minHoursToFullDay,
         with_range_hours:
            timeFormatType === "rangeOfHours" &&
            isSameDay &&
            hoursDiff <= minHoursToFullDay,
      };

   } else if (values.type === "MedicalAppointment") {

      const isMedicalFullDay = timeFormatType === "fullDay";

      payload.permit_application_medical_appointment = {
         is_full_day: isMedicalFullDay,
         start_date: convertToIsoUtcZ(values.start_date),
         start_time: isMedicalFullDay
            ? null
            : formatTimeToApi(values.start_time),
         end_time: isMedicalFullDay ? null : formatTimeToApi(values.end_time),
         images: mapImagesForPayload(values.medical_images),
      };

   } else if (values.type === "DonatedVacations") {

      payload.permit_application_donated_vacations = {
         amount_days: values.donated_vacation_days || 0,
         identification_collaborator_to_receive:
            values.beneficiary_identification?.trim() || "",
      };

   } else if (values.type === "VacationPay") {
      payload.permit_application_vacation_pay = {
         amount_days: values.amount_days || 0,
         request_date: convertToIsoUtcZ(),
      };
   } else if (isLeavePermissionType(values.type)) {
      const isRangeOfHours =
         isSameDay && timeFormatType === "rangeOfHours";

      payload.permit_application_leave = {
         start_date: convertToIsoUtcZ(values.start_date),
         end_date: convertToIsoUtcZ(values.end_date),
         start_time: isRangeOfHours
            ? formatTimeToApi(values.start_time)
            : null,
         end_time: isRangeOfHours
            ? formatTimeToApi(values.end_time)
            : null,
         family_relationship: Number(
            PermitFamilyRelationshipEnum.None.value,
         ),
         images: mapImagesForPayload(values.medical_images),
      };
   }

   return payload;
};
