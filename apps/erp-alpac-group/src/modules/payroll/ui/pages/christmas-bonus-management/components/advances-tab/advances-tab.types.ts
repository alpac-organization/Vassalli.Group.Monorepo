export type AdvancesTabProps = {
  // Solicitud de adelanto: solo se muestra si el padre la habilita.
  isRequestOpen?: boolean;
  onRequestClose?: () => void;
  // Acota el listado a la sucursal y al área del usuario en sesión (vista del Manager).
  scopeToUser?: boolean;
};
