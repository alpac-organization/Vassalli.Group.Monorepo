import { Document, Image, Page, Text, View } from "@react-pdf/renderer";

import {
  EMPTY_VALUE,
  displayText,
  formatCurrency,
  formatDateTime,
  formatQuantity,
} from "../../../entradas/components/entradas-detail-modal/entradas-detail-modal.utils";
import { inventoryReturnPdfStyles as styles } from "./inventory-return-pdf.styles";
import {
  RETURN_REASON_LABEL,
  RETURN_RESOLUTION_LABEL,
  RETURN_STATUS_LABEL,
} from "../../returns.constants";

import type { InventoryReturnDetailDto } from "@app/modules/Inventory/domain/api-contract/responses/inventory-returns.response";

export interface InventoryReturnPdfProps {
  detail: InventoryReturnDetailDto;
  logoUrl?: string | null;
}

const REQUEST_TYPE_LABEL: Record<"Supply" | "Fuel", string> = {
  Supply: "Solicitud de suministros",
  Fuel: "Solicitud de combustible",
};

const formatReturnQuantity = (quantity: number, unit?: string | null): string => {
  const value = formatQuantity(quantity, unit ?? "");
  return unit ? value : `${quantity}`;
};

export function InventoryReturnPDF({ detail, logoUrl }: InventoryReturnPdfProps) {
  const returnCode = detail.code?.toUpperCase() || EMPTY_VALUE;
  const companyTitle = "ALPAC";
  const statusLabel = RETURN_STATUS_LABEL[detail.status] ?? detail.status;
  const reasonLabel = RETURN_REASON_LABEL[detail.reason] ?? detail.reason;
  const resolutionLabel = detail.resolution_type
    ? (RETURN_RESOLUTION_LABEL[detail.resolution_type] ?? detail.resolution_type)
    : EMPTY_VALUE;

  const items = detail.items ?? [];
  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.returned_quantity) || 0) * (Number(item.unit_cost) || 0),
    0,
  );
  const totalReturnedQuantity = items.reduce(
    (sum, item) => sum + (Number(item.returned_quantity) || 0),
    0,
  );

  const processedByName = displayText(
    detail.received_by_user_name ?? detail.resolved_by_user_name,
  );
  const printedAt = formatDateTime(new Date().toISOString());

  const requestLabel = detail.request_code
    ? detail.request_type
      ? `${detail.request_code} · ${REQUEST_TYPE_LABEL[detail.request_type]}`
      : detail.request_code
    : EMPTY_VALUE;

  return (
    <Document title={`Devolucion ${returnCode !== EMPTY_VALUE ? returnCode : "inventario"}.pdf`}>
      <Page size="LEGAL" style={styles.page} wrap>
        <View style={styles.header} wrap={false}>
          <View style={styles.headerSide}>
            {logoUrl ? <Image src={logoUrl} style={styles.logo} /> : null}
          </View>

          <View style={styles.headerCenter}>
            <Text style={styles.companyName}>{companyTitle}</Text>
            <Text style={styles.title}>DEVOLUCIÓN DE INVENTARIO</Text>
            <Text style={styles.codeBadge}>{returnCode}</Text>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.headerMetaLabel}>Impreso el</Text>
            <Text style={styles.headerMetaValue}>{printedAt}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Información general</Text>
        <View style={styles.grid}>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Código de devolución</Text>
            <Text style={styles.value}>{returnCode}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Estado</Text>
            <Text style={styles.value}>{statusLabel}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Motivo</Text>
            <Text style={styles.value}>{reasonLabel}</Text>
          </View>

          <View style={styles.fieldThird}>
            <Text style={styles.label}>Salida origen</Text>
            <Text style={styles.value}>{detail.output_code?.toUpperCase() || EMPTY_VALUE}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Solicitud asociada</Text>
            <Text style={styles.value}>{requestLabel}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Resolución</Text>
            <Text style={styles.value}>{resolutionLabel}</Text>
          </View>

          <View style={styles.fieldThird}>
            <Text style={styles.label}>Sucursal</Text>
            <Text style={styles.value}>{displayText(detail.branch_name)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Almacén</Text>
            <Text style={styles.value}>{displayText(detail.warehouse_name)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Área de trabajo</Text>
            <Text style={styles.value}>{displayText(detail.work_area_name)}</Text>
          </View>

          <View style={styles.fieldThird}>
            <Text style={styles.label}>Centro de costo</Text>
            <Text style={styles.value}>{displayText(detail.cost_center_name)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Fecha de creación</Text>
            <Text style={styles.value}>{formatDateTime(detail.created_at)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Nota de crédito / recibo</Text>
            <Text style={styles.value}>
              {displayText(detail.credit_note_or_receipt_number)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Responsables de la devolución</Text>
        <View style={styles.grid}>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Generado por</Text>
            <Text style={styles.value}>{displayText(detail.requested_by_user_name)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Aprobado por (Jefe)</Text>
            <Text style={styles.value}>{displayText(detail.approved_by_user_name)}</Text>
            {detail.approved_at ? (
              <Text style={styles.subValue}>{formatDateTime(detail.approved_at)}</Text>
            ) : null}
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Recibido / procesado por</Text>
            <Text style={styles.value}>{processedByName}</Text>
            {detail.received_at || detail.resolved_at ? (
              <Text style={styles.subValue}>
                {formatDateTime(detail.received_at ?? detail.resolved_at)}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Artículos en devolución</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader} wrap={false}>
            <Text style={[styles.tableCell, styles.headerCell, styles.colCode]}>Código</Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colProduct]}>Producto</Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colDispatched]}>
              Despachado
            </Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colReturned]}>
              Devuelto
            </Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colUnitCost]}>
              Costo unit.
            </Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colTotal]}>Total</Text>
          </View>

          {items.length === 0 ? (
            <View style={styles.tableRow} wrap={false}>
              <Text style={styles.tableCell}>Sin artículos registrados.</Text>
            </View>
          ) : (
            items.map((item, index) => {
              const unit = item.unit_measure_symbol || item.unit_measure_name || "";
              const lineTotal =
                (Number(item.returned_quantity) || 0) * (Number(item.unit_cost) || 0);

              return (
                <View
                  key={item.inventory_return_item_id ?? `${item.product_id}-${index}`}
                  style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
                  wrap={false}
                >
                  <Text style={[styles.tableCell, styles.colCode]}>
                    {item.product_code?.toUpperCase() || EMPTY_VALUE}
                  </Text>
                  <View style={[styles.tableCell, styles.colProduct]}>
                    <Text>{displayText(item.product_name)}</Text>
                    {item.condition_notes ? (
                      <Text style={styles.subValue}>{item.condition_notes}</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.tableCell, styles.colDispatched]}>
                    {formatReturnQuantity(item.dispatched_quantity, unit)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colReturned]}>
                    {formatReturnQuantity(item.returned_quantity, unit)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colUnitCost]}>
                    {formatCurrency(item.unit_cost)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colTotal]}>
                    {formatCurrency(lineTotal)}
                  </Text>
                </View>
              );
            })
          )}

          {items.length > 0 ? (
            <View style={styles.totalsRow} wrap={false}>
              <Text style={styles.totalsLabelCell}>
                Total de la devolución ({formatQuantity(totalReturnedQuantity, "")} unidades)
              </Text>
              <Text style={styles.totalsValueCell}>{formatCurrency(totalAmount)}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.observationsBox} wrap={false}>
          <Text style={styles.observationsLabel}>OBSERVACIONES DE DEVOLUCIÓN</Text>
          <Text style={styles.value}>
            {detail.observations?.trim() || "Sin observaciones."}
          </Text>
        </View>

        {detail.resolution_notes ? (
          <View style={styles.observationsBox} wrap={false}>
            <Text style={styles.observationsLabel}>NOTAS DE RESOLUCIÓN</Text>
            <Text style={styles.value}>{detail.resolution_notes}</Text>
          </View>
        ) : null}

        {detail.rejection_reason ? (
          <View style={styles.observationsBox} wrap={false}>
            <Text style={styles.observationsLabel}>MOTIVO DE RECHAZO</Text>
            <Text style={styles.value}>{detail.rejection_reason}</Text>
          </View>
        ) : null}

        <View style={styles.signaturesRow} wrap={false}>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>
              {displayText(detail.requested_by_user_name)}
            </Text>
            <Text style={styles.signatureLabel}>
              Solicitante: Gestión de Compra / Administrador.
            </Text>
          </View>

          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>{processedByName}</Text>
            <Text style={styles.signatureLabel}>
              Recibido en Bodega: Responsable de Inventario.
            </Text>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>Documento generado para impresión</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
