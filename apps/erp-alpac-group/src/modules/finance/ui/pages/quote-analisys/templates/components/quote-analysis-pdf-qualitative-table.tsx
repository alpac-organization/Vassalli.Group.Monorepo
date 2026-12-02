import { Text, View } from "@react-pdf/renderer";
import { quoteAnalysisPdfStyles as styles } from "@app/modules/finance/ui/pages/quote-analisys/templates/styles/quote-analysis.styles";
import {
	EMPTY_CELL,
	QUALITATIVE_LABEL_WIDTH,
	QUALITATIVE_PROVIDERS_WIDTH,
	QUALITATIVE_ROWS,
	type QuoteAnalysisPdfPalette,
} from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import {
	getProviderHeaderColor,
	getQualitativeProviderWidth,
} from "@app/modules/finance/ui/pages/quote-analisys/templates/utils/pdf-layout.utils";
import type {
	QuoteAnalysisPdfQualitative,
	QuoteAnalysisPdfSupplier,
} from "@app/modules/finance/ui/pages/quote-analisys/templates/types/quote-analysis.types";

type QuoteAnalysisPdfQualitativeTableProps = {
	suppliers: QuoteAnalysisPdfSupplier[];
	qualitative: QuoteAnalysisPdfQualitative;
	palette: QuoteAnalysisPdfPalette;
	colorIndexOffset?: number;
};

export function QuoteAnalysisPdfQualitativeTable({
	suppliers,
	qualitative,
	palette,
	colorIndexOffset = 0,
}: QuoteAnalysisPdfQualitativeTableProps) {
	const hasSuppliers = suppliers.length > 0;
	const providerWidth = getQualitativeProviderWidth(suppliers.length);
	const lastSupplierIndex = suppliers.length - 1;

	return (
		<View
			wrap={false}
			style={[
				styles.table,
				styles.sectionGap,
				{ borderColor: palette.borderOuter },
			]}
		>
			<View style={[styles.row, { borderBottomColor: palette.borderOuter }]} wrap={false}>
				<View
					style={[
						styles.cell,
						{
							width: QUALITATIVE_LABEL_WIDTH,
							backgroundColor: palette.headerBg,
							borderRightColor: palette.borderOuter,
						},
					]}
				>
					<Text style={[styles.qualLabel, { color: palette.headerText }]}>
						Criterio
					</Text>
				</View>
				{suppliers.map((supplier, index) => {
					const providerColor = getProviderHeaderColor(
						index + colorIndexOffset,
						palette,
					);
					return (
						<View
							key={`qhdr-${supplier.supplierId}`}
							style={[
								styles.cell,
								{
									width: providerWidth,
									backgroundColor: providerColor.background,
								},
								index === lastSupplierIndex ? styles.cellLast : {},
							]}
						>
							<Text style={[styles.qualHeader, { color: providerColor.text }]}>
								{supplier.name}
							</Text>
						</View>
					);
				})}
				{!hasSuppliers ? (
					<View
						style={[
							styles.cell,
							styles.cellLast,
							{
								width: QUALITATIVE_PROVIDERS_WIDTH,
								backgroundColor: palette.primarySoft,
							},
						]}
					>
						<Text style={[styles.qualHeader, { color: palette.primaryDark }]}>
							Proveedores
						</Text>
					</View>
				) : null}
			</View>

			{QUALITATIVE_ROWS.map((row, rowIndex) => (
				<View
					key={row.key}
					wrap={false}
					style={[
						styles.row,
						rowIndex % 2 === 1 ? { backgroundColor: palette.surfaceAlt } : {},
						rowIndex === QUALITATIVE_ROWS.length - 1 ? styles.rowLast : {},
					]}
				>
					<View style={[styles.cell, { width: QUALITATIVE_LABEL_WIDTH }]}>
						<Text style={[styles.qualLabel, { color: palette.primaryDark }]}>
							{row.label}
						</Text>
					</View>
					{suppliers.map((supplier, index) => (
						<View
							key={`${row.key}-${supplier.supplierId}`}
							style={[
								styles.cell,
								{ width: providerWidth },
								index === lastSupplierIndex ? styles.cellLast : {},
							]}
						>
							<Text style={[styles.bodyText, styles.cellCenter]}>
								{qualitative[row.key][supplier.supplierId] ?? EMPTY_CELL}
							</Text>
						</View>
					))}
				</View>
			))}
		</View>
	);
}
