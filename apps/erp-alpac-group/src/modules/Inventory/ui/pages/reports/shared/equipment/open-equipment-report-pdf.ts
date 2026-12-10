export function openEquipmentReportPdf(blob: Blob, fileName = "reporte-equipos.pdf") {
   const url = URL.createObjectURL(blob);
   const opened = window.open(url, "_blank", "noopener,noreferrer");

   if (!opened) {
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
   }

   setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
