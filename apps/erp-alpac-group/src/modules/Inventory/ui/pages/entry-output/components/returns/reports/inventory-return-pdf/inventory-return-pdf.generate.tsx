import type { InventoryReturnDetailDto } from "@app/modules/Inventory/domain/api-contract/responses/inventory-returns.response";

async function resolveSafeLogoDataUrl(url?: string | null): Promise<string | undefined> {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("data:")) return trimmed;

  try {
    const response = await fetch(trimmed, { mode: "cors" });
    if (!response.ok) return undefined;
    const blob = await response.blob();

    return await new Promise<string | undefined>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : undefined);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export async function generateInventoryReturnPdf(
  detail: InventoryReturnDetailDto,
  logoUrl?: string | null,
): Promise<Blob> {
  const [{ pdf }, { InventoryReturnPDF }, safeLogo] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./inventory-return-pdf"),
    resolveSafeLogoDataUrl(logoUrl),
  ]);

  return pdf(<InventoryReturnPDF detail={detail} logoUrl={safeLogo} />).toBlob();
}

export async function openInventoryReturnPdf(
  detail: InventoryReturnDetailDto,
  logoUrl?: string | null,
): Promise<void> {
  const blob = await generateInventoryReturnPdf(detail, logoUrl);
  const blobUrl = URL.createObjectURL(blob);
  const opened = window.open(blobUrl, "_blank", "noopener,noreferrer");

  if (!opened) {
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `Devolucion-${detail.code?.toUpperCase() || "inventario"}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}
