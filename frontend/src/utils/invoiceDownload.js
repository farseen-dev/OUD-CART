import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

function sanitizeSegment(value) {
  return String(value || "invoice")
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

export function downloadInvoiceDocument(order, options = {}) {
  const {
    formatPrice = (value) => `${value ?? 0}`,
    formatDate = (value) => new Date(value || Date.now()).toLocaleDateString(),
    includeCollection = false,
  } = options;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 44;
  let cursorY = 56;

  const customerName = order.user?.name || order.shippingAddress?.name || "Customer";
  const addressLine2 = [order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.zip].filter(Boolean).join(", ");
  const total = order.totalAmount || order.total || 0;
  const subtotal = order.subtotal || total;
  const shipping = order.shippingAmount || 0;
  const discount = order.discountAmount || 0;
  const tax = order.taxAmount || 0;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("Noir Oudh", marginX, cursorY);
  doc.setFontSize(10);
  doc.setTextColor(138, 101, 40);
  doc.text("THE ESSENCE OF LEGACY", marginX, cursorY + 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(22, 17, 13);
  doc.text("Invoice", pageWidth - marginX, cursorY, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(`Order: ${order._id}`, pageWidth - marginX, cursorY + 20, { align: "right" });
  doc.text(`Date: ${formatDate(order.createdAt)}`, pageWidth - marginX, cursorY + 36, { align: "right" });
  doc.text(`Status: ${order.orderStatus || "processing"}`, pageWidth - marginX, cursorY + 52, { align: "right" });

  cursorY += 92;

  doc.setDrawColor(219, 198, 163);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(138, 101, 40);
  doc.text("BILLING / SHIPPING", marginX, cursorY);
  cursorY += 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(22, 17, 13);
  doc.text(customerName, marginX, cursorY);
  cursorY += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  [order.shippingAddress?.fullAddress, addressLine2, order.shippingAddress?.country, order.shippingAddress?.phone]
    .filter(Boolean)
    .forEach((line) => {
      doc.text(String(line), marginX, cursorY);
      cursorY += 14;
    });

  cursorY += 12;

  const head = [
    includeCollection
      ? ["Product", "Collection", "Size", "Qty", "Price"]
      : ["Product", "Size", "Qty", "Total"],
  ];

  const body = (order.items || []).map((item) =>
    includeCollection
      ? [
          item.name || "-",
          item.purchaseLabel || "-",
          item.sizeLabel || "-",
          `${item.quantity || 0}`,
          formatPrice(item.price || 0),
        ]
      : [
          item.name || "Perfume",
          item.sizeLabel || "-",
          `${item.quantity || 0}`,
          formatPrice((item.price || 0) * (item.quantity || 0)),
        ],
  );

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head,
    body,
    theme: "grid",
    headStyles: {
      fillColor: [239, 226, 202],
      textColor: [111, 87, 51],
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 10,
      textColor: [22, 17, 13],
      cellPadding: 10,
    },
    styles: {
      lineColor: [231, 220, 201],
      lineWidth: 1,
    },
    columnStyles: includeCollection
      ? {
          3: { halign: "center", cellWidth: 46 },
          4: { halign: "right", cellWidth: 88 },
        }
      : {
          2: { halign: "center", cellWidth: 46 },
          3: { halign: "right", cellWidth: 88 },
        },
  });

  cursorY = doc.lastAutoTable.finalY + 28;

  const totalsX = pageWidth - marginX - 220;
  const totals = [
    ["Subtotal", formatPrice(subtotal)],
    ["Shipping", formatPrice(shipping)],
    ["Discount", `- ${formatPrice(discount)}`],
    ["Tax", formatPrice(tax)],
    ["Total", formatPrice(total)],
  ];

  totals.forEach(([label, value], index) => {
    const isTotal = index === totals.length - 1;
    doc.setFont("helvetica", isTotal ? "bold" : "normal");
    doc.setFontSize(isTotal ? 12 : 10.5);
    doc.text(label, totalsX, cursorY);
    doc.text(value, pageWidth - marginX, cursorY, { align: "right" });
    cursorY += isTotal ? 20 : 16;
  });

  doc.save(`${sanitizeSegment(customerName)}-invoice.pdf`);
}
