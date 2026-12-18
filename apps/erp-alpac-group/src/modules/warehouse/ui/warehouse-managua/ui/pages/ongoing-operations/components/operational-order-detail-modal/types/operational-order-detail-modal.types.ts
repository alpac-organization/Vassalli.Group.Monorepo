export interface OperationalOrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string | null;
  onSuccess?: () => void;
  onNavigateToOrder?: (id: string) => void;
}