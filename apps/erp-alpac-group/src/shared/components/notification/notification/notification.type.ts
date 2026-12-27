export type NotificationVisualCategory =
   | "approved"
   | "rejected"
   | "warning"
   | "broadcast"
   | "reminder"
   | "default";

export interface NotificationProps {
   title: string;
   description: string;
   date: string;
   time: string;
   wasRead?: boolean;
   imageUrl?: string | null;
   category?: NotificationVisualCategory;
   hasRedirect?: boolean;
   onClick?: () => void;
   onMarkRead?: () => void;
}
