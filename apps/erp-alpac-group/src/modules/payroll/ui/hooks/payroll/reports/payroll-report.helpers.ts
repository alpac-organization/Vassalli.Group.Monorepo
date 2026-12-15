import { getProcessedSignatureImage } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/processSignatureImage";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";

export const processSignature = async (image?: string | null) =>
  image ? await getProcessedSignatureImage(image) : "";

export const getCompanyLogoUrl = () => useCompanyStore.getState().urlImage;
