export type PdfDocumentMeta = {
  companyName: string;
  logoUrl?: string | null;
  generatedAt: string;
  filterLines: string[];
};

export type PdfHeaderProps = {
  logoUrl?: string | null;
  companyName: string;
  title: string;
  details: string[];
};

export type PdfFooterProps = {
  generatedAt: string;
};

export type PdfSummaryItem = {
  label: string;
  value: string;
};

export type PdfColumn<T> = {
  key: string;
  label: string;
  flex: number;
  align?: "right";
  render: (row: T) => string;
};

export type PdfTableProps<T> = {
  columns: PdfColumn<T>[];
  rows: T[];
  totals?: Record<string, string>;
};
