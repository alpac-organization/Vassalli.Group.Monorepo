/**
 * Respuesta del servidor (`GET /companies/{company_id}/users/modules`) que detalla
 * los módulos disponibles para el usuario en una empresa.
 * Sincronizada con `UserModuleDto` del backend.
 * @interface ModulesAvailableResponse
 */
export interface ModulesAvailableResponse {
  /**
   * Nombre comercial o descriptivo del módulo.
   * @example "Nómina"
   */
  module_name: string;

  /**
   * Breve explicación de las funcionalidades incluidas en el módulo.
   * @example "Gestión integral de salarios, prestaciones y seguridad social."
   */
  description?: string | null;

  /**
   * Código interno alfanumérico para validaciones de permisos o lógica de negocio.
   * @example "ALM-004"
   */
  module_code: string;

  /**
   * Ruta de redirección del módulo.
   * @example "/payroll/collaborators"
   */
  path_redirect?: string | null;

  /**
   * Ícono del módulo para modo claro.
   */
  icon_normal_url?: string | null;

  /**
   * Ícono del módulo para modo oscuro/neutral.
   */
  icon_neutral_url?: string | null;

  /**
   * Estado operativo del módulo.
   */
  module_status: "Active" | "Inactive" | "Maintenance";

  /**
   * Tipo de rol del módulo.
   * @example "Administrator"
   */
  role_type: string;
}
