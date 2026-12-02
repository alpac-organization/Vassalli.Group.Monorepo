export const FIXED_WIDTH = {
	qty: "6%",
	um: "7%",
	desc: "21%",
} as const;

export const FIXED_COLUMNS_TOTAL_WIDTH = "34%";
export const PROVIDERS_TOTAL_WIDTH = "66%";
export const QUALITATIVE_LABEL_WIDTH = "28%";
export const QUALITATIVE_PROVIDERS_WIDTH = "72%";
export const SUB_COL_WIDTH = "25%";
export const SUB_COL_COUNT = 4;

export type QuoteAnalysisPdfProviderColor = {
	background: string;
	text: string;
};

export type QuoteAnalysisPdfPalette = {
	headerBg: string;
	headerText: string;
	accent: string;
	primaryDark: string;
	primarySoft: string;
	border: string;
	borderOuter: string;
	surface: string;
	surfaceAlt: string;
	ink: string;
	muted: string;
	white: string;
	providerHeaders: readonly QuoteAnalysisPdfProviderColor[];
};

export const QUOTE_ANALYSIS_PASTEL_BLUE_PALETTE: QuoteAnalysisPdfPalette = {
	headerBg: "#2563eb",
	headerText: "#ffffff",
	accent: "#3b82f6",
	primaryDark: "#1e3a5f",
	primarySoft: "#e4effa",
	border: "#dbe6f2",
	borderOuter: "#b8cde4",
	surface: "#f4f8fc",
	surfaceAlt: "#f8fbfe",
	ink: "#243b53",
	muted: "#627d98",
	white: "#ffffff",
	providerHeaders: [
		{ background: "#e4effa", text: "#1e3a5f" },
		{ background: "#edf4fc", text: "#2c4c74" },
		{ background: "#dceaf7", text: "#1e3a5f" },
	],
};

export function resolveQuoteAnalysisPdfPalette(): QuoteAnalysisPdfPalette {
	return QUOTE_ANALYSIS_PASTEL_BLUE_PALETTE;
}

export const EMPTY_CELL = "—";

export const PROVIDER_SUB_HEADERS = [
	"Marca",
	"P/U",
	"IVA",
	"Precio total",
] as const;

export const TOTALS_ROWS = [
	{ key: "subtotal", label: "Sub total" },
	{ key: "iva", label: "IVA" },
	{ key: "total", label: "TOTAL" },
] as const;

export const QUALITATIVE_ROWS = [
	{ key: "proformaNumber", label: "* N° Proforma" },
	{ key: "delivery", label: "* Plazo de entrega" },
	{ key: "transport", label: "* Transporte" },
	{ key: "warranty", label: "* Período de garantía" },
	{ key: "quality", label: "* Calidad" },
	{ key: "inventory", label: "* Disponibilidad de inventario" },
	{ key: "paymentMethod", label: "* Forma de pago" },
] as const;

export const DESCRIPTION_MAX_CHARS = 100;
