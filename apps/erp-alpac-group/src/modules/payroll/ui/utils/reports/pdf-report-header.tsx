import { Image, Text, View } from "@react-pdf/renderer";
import type { ComponentProps } from "react";

type Style = NonNullable<ComponentProps<typeof View>["style"]>;

export type PdfReportHeaderStyles = {
  headerContainer: Style;
  headerInner?: Style;
  logo: Style;
  headerTextBlock: Style;
  title: Style;
  branchName: Style;
  periodText: Style;
};

type PdfReportHeaderProps = {
  styles: PdfReportHeaderStyles;
  logoUrl?: string | null;
  title: string;
  branchName?: string;
  periodLabel?: string;
};

export function PdfReportHeader({
  styles,
  logoUrl,
  title,
  branchName,
  periodLabel,
}: PdfReportHeaderProps) {
  const content = (
    <>
      {logoUrl ? (
        <Image src={logoUrl} style={styles.logo} />
      ) : (
        <View style={styles.logo} />
      )}
      <View style={styles.headerTextBlock}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.branchName}>{branchName}</Text>
        {periodLabel ? (
          <Text style={styles.periodText}>{periodLabel}</Text>
        ) : null}
      </View>
    </>
  );

  return (
    <View style={styles.headerContainer} fixed>
      {styles.headerInner ? (
        <View style={styles.headerInner}>{content}</View>
      ) : (
        content
      )}
    </View>
  );
}
