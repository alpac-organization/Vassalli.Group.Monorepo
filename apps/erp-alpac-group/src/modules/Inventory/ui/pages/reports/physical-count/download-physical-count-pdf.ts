export function getPhysicalCountPdfFileName(
   createdAt: string | null | undefined,
): string {
   const match = createdAt?.match(/^(\d{4})-(\d{2})-(\d{2})/);
   if (!match) return "levantamiento.pdf";

   const [, year, month, day] = match;
   return `levantamiento-${day}-${month}-${year}.pdf`;
}

export function downloadPhysicalCountPdf(blob: Blob, fileName: string): void {
   const url = URL.createObjectURL(blob);
   const link = document.createElement("a");

   link.href = url;
   link.download = fileName;
   document.body.appendChild(link);
   link.click();
   link.remove();

   setTimeout(() => URL.revokeObjectURL(url), 0);
}
