import { Image, Text, View } from "@react-pdf/renderer";
import type { QuoteAnalysisPdfPalette } from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import { quoteAnalysisPdfStyles as styles } from "@app/modules/finance/ui/pages/quote-analisys/templates/styles/quote-analysis.styles";

type QuoteAnalysisPdfHeaderProps = {
	companyLogoUrl?: string;
	dateLabel: string;
	palette: QuoteAnalysisPdfPalette;
};

export function QuoteAnalysisPdfHeader({
	companyLogoUrl,
	dateLabel,
	palette,
}: QuoteAnalysisPdfHeaderProps) {
	return (
		<View style={[styles.headerRow, { borderBottomColor: palette.accent }]}>
			<View style={styles.headerLeft}>
				{companyLogoUrl ? (
					<Image src={companyLogoUrl} style={styles.logo} />
				) : null}
			</View>
			<View style={styles.headerCenter}>
				<Text style={[styles.documentTitle, { color: palette.primaryDark }]}>
					CUADRO DE ANÁLISIS COMPARATIVO
				</Text>
				<Text style={[styles.dateLine, { color: palette.muted }]}>
					1. Fecha de elaboración: {dateLabel}
				</Text>
			</View>
			<View style={styles.headerRight} />
		</View>
	);
}
