import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface RegisterPushTokenRequest extends Omit<BaseRequest, "module_code"> {
   /**
    * Token FCM del dispositivo
    */
   token: string;

   /**
    * Nombre del dispositivo
    */
   device_name?: string;

   /**
    * Identificador persistente de la instalación (permite rotación limpia de tokens)
    */
   device_installation_id?: string;

   /**
    * Plataforma del dispositivo (web | pwa_desktop | pwa_mobile | android | ios)
    */
   platform?: string;
}