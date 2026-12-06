import fs from "node:fs";
import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { InvoiceData } from "@/services/invoice-data";

const regularPath = path.join(process.cwd(), "assets", "fonts", "NotoSans-Regular.ttf");
const boldPath = path.join(process.cwd(), "assets", "fonts", "NotoSans-Bold.ttf");
const hasFonts = fs.existsSync(regularPath) && fs.existsSync(boldPath);
let warned = false;

if (hasFonts) {
  Font.register({ family: "NotoSans", src: regularPath, fontWeight: 400 });
  Font.register({ family: "NotoSans", src: boldPath, fontWeight: 700 });
} else if (!warned) {
  warned = true;
  console.warn("Noto Sans fonts not found; invoice PDF is using Helvetica and Rs.");
}

function clean(value: unknown): string {
  const text = typeof value === "string" ? value : String(value ?? "");
  if (hasFonts) {
    return text.replace(
      /[^\u0020-\u007E\u0080-\u024F\u0370-\u03FF\u0400-\u04FF\u2010-\u205F]/g,
      "?",
    );
  }
  return text.replace(/[^\u0000-\u00FF]/g, "?");
}

function money(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const decimal = paise % 100;
  const indian = rupees.toString();
  let last = "";
  if (indian.length > 3) {
    last = `,${indian.slice(-3)}`;
    const rest = indian.slice(0, -3);
    last =
      rest.replace(/\d{1,2}(?=(\d{2})*$)/g, (match) => match).replace(/(\d)(?=(\d{2})+$)/g, "$1,") +
      last;
  } else {
    last = indian;
  }
  return `${hasFonts ? "₹ " : "Rs. "}${last}.${String(decimal).padStart(2, "0")}`;
}

const styles = StyleSheet.create({
  page: { padding: 28, fontFamily: hasFonts ? "NotoSans" : "Helvetica", fontSize: 8.5 },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  block: { width: "48%" },
  bold: { fontWeight: 700 },
  table: { marginTop: 14, borderWidth: 1, borderColor: "#999" },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#bbb" },
  cell: { padding: 3, borderRightWidth: 0.5, borderColor: "#bbb" },
  totalBlock: { width: "55%", marginLeft: "45%", marginTop: 10 },
  footer: { marginTop: 18, borderTopWidth: 0.5, paddingTop: 8 },
});

export function InvoiceDocument({ data }: { data: InvoiceData }) {
  const intra = !data.isInterState;
  const headers = [
    "#",
    "Description",
    "HSN/SAC",
    "Qty",
    "Unit price",
    "Taxable",
    "GST %",
    ...(intra ? ["CGST", "SGST"] : ["IGST"]),
    "Total",
  ];
  const width = [18, 108, 38, 24, 48, 48, 28, ...(intra ? [38, 38] : [38]), 48];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{clean("TAX INVOICE")}</Text>
        <View style={styles.row}>
          <View style={styles.block}>
            <Text style={styles.bold}>
              {clean(data.supplier.tradeName || data.supplier.legalName)}
            </Text>
            <Text>{clean(data.supplier.legalName)}</Text>
            {data.supplier.addressLines.map((line) => (
              <Text key={line}>{clean(line)}</Text>
            ))}
            <Text>GSTIN: {clean(data.supplier.gstin)}</Text>
          </View>
          <View style={styles.block}>
            <Text>Invoice number: {clean(data.number)}</Text>
            <Text>
              Date:{" "}
              {clean(
                new Intl.DateTimeFormat("en-GB", {
                  timeZone: "Asia/Kolkata",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }).format(new Date(data.issuedAt)),
              )}
            </Text>
            <Text>Reference: {clean(data.reference)}</Text>
            <Text>
              Place of supply:{" "}
              {clean(`${data.placeOfSupply.stateName} (${data.placeOfSupply.stateCode})`)}
            </Text>
            <Text>Reverse charge: {clean(data.reverseCharge)}</Text>
          </View>
        </View>

        <View style={{ marginTop: 14 }}>
          <Text style={styles.bold}>Bill to / Ship to</Text>
          <Text>{clean(data.recipient.name)}</Text>
          {data.recipient.addressLines.map((line) => (
            <Text key={line}>{clean(line)}</Text>
          ))}
          <Text>{clean(data.recipient.email)}</Text>
          {data.recipient.phone ? <Text>{clean(data.recipient.phone)}</Text> : null}
        </View>

        <View style={styles.table}>
          <View style={styles.tableRow}>
            {headers.map((header, index) => (
              <Text key={header} style={[styles.cell, { width: width[index] }]}>
                {clean(header)}
              </Text>
            ))}
          </View>
          {data.lines.map((line, index) => {
            const values = [
              String(index + 1),
              line.description,
              line.hsnOrSac,
              String(line.quantity),
              money(line.unitPricePaise),
              money(line.taxableValuePaise),
              `${line.gstRatePercent}%`,
              ...(intra ? [money(line.cgstPaise), money(line.sgstPaise)] : [money(line.igstPaise)]),
              money(line.totalPaise),
            ];
            return (
              <View key={`${line.description}-${index}`} style={styles.tableRow}>
                {values.map((value, valueIndex) => (
                  <Text key={valueIndex} style={[styles.cell, { width: width[valueIndex] }]}>
                    {clean(value)}
                  </Text>
                ))}
              </View>
            );
          })}
        </View>

        <View style={styles.totalBlock}>
          <Text>Taxable total: {clean(money(data.totals.taxableValuePaise))}</Text>
          {intra ? (
            <>
              <Text>CGST: {clean(money(data.totals.cgstPaise))}</Text>
              <Text>SGST: {clean(money(data.totals.sgstPaise))}</Text>
            </>
          ) : (
            <Text>IGST: {clean(money(data.totals.igstPaise))}</Text>
          )}
          <Text style={styles.bold}>Grand total: {clean(money(data.totals.grandTotalPaise))}</Text>
        </View>
        <Text style={{ marginTop: 8 }}>Amount in words: {clean(data.amountInWords)}</Text>
        <View style={styles.footer}>
          <Text>{clean(data.footerNote)}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderInvoicePdf(data: InvoiceData): Promise<Buffer> {
  return Buffer.from(await renderToBuffer(<InvoiceDocument data={data} />));
}
