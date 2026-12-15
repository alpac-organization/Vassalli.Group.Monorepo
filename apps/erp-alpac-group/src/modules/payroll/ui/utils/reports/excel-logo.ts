import type { Workbook, Worksheet } from "exceljs";
import {
  LOGO_MAX_HEIGHT,
  LOGO_MAX_WIDTH,
} from "@app/modules/payroll/ui/utils/reports/excel-theme";

export function fitImageInBox(
  naturalWidth: number,
  naturalHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const ratio = naturalWidth / naturalHeight;
  let width = maxWidth;
  let height = maxHeight;
  if (width / height > ratio) {
    width = height * ratio;
  } else {
    height = width / ratio;
  }
  return { width: Math.round(width), height: Math.round(height) };
}

export async function getImageNaturalSize(
  arrayBuffer: ArrayBuffer,
): Promise<{ width: number; height: number }> {
  const blob = new Blob([arrayBuffer]);
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Error al cargar la imagen"));
      image.src = url;
    });
    return { width: img.naturalWidth, height: img.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

type ExcelImageExtension = "png" | "jpeg" | "gif";

export function getImageExtension(url: string): ExcelImageExtension {
  const extension = url.match(/\.(\w+)(?:\?.*)?$/)?.[1]?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "jpeg";
  if (extension === "gif") return "gif";
  return "png";
}

export async function appendExcelLogo(
  wb: Workbook,
  ws: Worksheet,
  logoUrl: string | null | undefined,
  column: number,
): Promise<void> {
  if (!logoUrl) return;

  try {
    const response = await fetch(logoUrl);
    if (!response.ok) return;

    const buffer = await response.arrayBuffer();
    const imageId = wb.addImage({
      buffer,
      extension: getImageExtension(logoUrl),
    });
    const naturalSize = await getImageNaturalSize(buffer);
    const logoSize = fitImageInBox(
      naturalSize.width,
      naturalSize.height,
      LOGO_MAX_WIDTH,
      LOGO_MAX_HEIGHT,
    );

    ws.addImage(imageId, {
      tl: { col: column, row: 0 },
      ext: logoSize,
      editAs: "oneCell",
    });
  } catch {
    return;
  }
}
