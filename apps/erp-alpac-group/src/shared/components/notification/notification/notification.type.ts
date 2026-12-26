export interface NotificationProps {
   title: string;
   description: string;
   date: string;
   time: string;
   wasRead?: boolean;
   onClick?: () => void;
}