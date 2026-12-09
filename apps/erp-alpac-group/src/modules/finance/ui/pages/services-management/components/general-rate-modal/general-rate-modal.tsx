import { RateModal } from "@app/modules/rates/ui/components/rate-modal/rate-modal";
import type { RateModalProps } from "@app/modules/rates/ui/components/rate-modal/rate-modal.types";

type GeneralRateModalProps = RateModalProps;

export const GeneralRateModal = (props: GeneralRateModalProps) => <RateModal {...props} />;
