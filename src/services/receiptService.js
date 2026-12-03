import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, generateReceiptNumber } from "../utils/formatters.js";
import { ZYREN_LOGO_BASE64 } from "../utils/zyrenLogoBase64.js";

/**
 * Format INR currency safely for PDF Helvetica standard font (ASCII-only, no '?' or '¹' artifacts)
 */
function formatPdfINR(amount) {
  const num = Math.round(Number(amount || 0));
  return `INR ${num.toLocaleString("en-IN")}`;
}

/**
 * Format USD equivalent
 */
function formatPdfUSD(amount) {
  const num = Math.round(Number(amount || 0));
  return `$${num.toLocaleString("en-US")}`;
}

/**
 * Generate a high-resolution, executive-grade PDF document for payment receipts
 */
export function generateReceiptPDF(receipt) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Palette
  const brandDark = [17, 14, 32]; // #110e20 obsidian violet
  const royalViolet = [109, 40, 217]; // #6d28d9 royal purple
  const electricPurple = [124, 92, 252]; // #7c5cfc vibrant accent
  const emeraldGreen = [16, 185, 129]; // #10b981 success
  const deepGreen = [22, 101, 52]; // #166534
  const textDark = [30, 41, 59]; // slate-800
  const textMuted = [100, 116, 139]; // slate-500
  const borderLight = [228, 222, 242]; // clean card border
  const cardBg = [248, 247, 253]; // subtle violet tint

  const receiptNum = receipt.receiptNumber || generateReceiptNumber();
  const receiptDate = formatDate(receipt.generatedAt || new Date());

  // ==========================================
  // 1. TOP HEADER BANNER (Y: 0 to 42 mm)
  // ==========================================
  doc.setFillColor(brandDark[0], brandDark[1], brandDark[2]);
  doc.rect(0, 0, 210, 42, "F");

  // Bottom Accent Lines (Electric Violet + Emerald)
  doc.setFillColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.rect(0, 42, 210, 2, "F");

  doc.setFillColor(emeraldGreen[0], emeraldGreen[1], emeraldGreen[2]);
  doc.rect(14, 42, 60, 2, "F");

  // Official Zyren Store Logo
  try {
    // Outer border ring for the logo
    doc.setFillColor(30, 24, 52);
    doc.roundedRect(13.8, 10.8, 20.4, 20.4, 2.5, 2.5, "F");
    doc.setDrawColor(electricPurple[0], electricPurple[1], electricPurple[2]);
    doc.setLineWidth(0.35);
    doc.roundedRect(13.8, 10.8, 20.4, 20.4, 2.5, 2.5, "D");
    doc.setLineWidth(0.2);

    // Render official Zyren Store logo image
    doc.addImage(ZYREN_LOGO_BASE64, "JPEG", 14, 11, 20, 20);
  } catch (err) {
    console.warn("Could not render logo in PDF, using fallback badge:", err);
    doc.setFillColor(electricPurple[0], electricPurple[1], electricPurple[2]);
    doc.roundedRect(14, 11, 20, 20, 3, 3, "F");
    doc.setFillColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("ZYREN", 24, 22.5, { align: "center" });
  }

  // Store Title
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("ZYREN STORE", 38, 20);

  // Subtitle / Tagline
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(216, 180, 254);
  doc.text("VERIFIED MLBB MARKETPLACE  •  SECURE ESCROW", 38, 27);

  // Right Header: Receipt Information Badge
  doc.setFillColor(255, 255, 255, 0.12);
  doc.roundedRect(130, 9, 66, 24, 2, 2, "F");
  doc.setDrawColor(255, 255, 255, 0.25);
  doc.roundedRect(130, 9, 66, 24, 2, 2, "D");

  doc.setFontSize(10.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("OFFICIAL RECEIPT", 163, 16, { align: "center" });

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(233, 213, 255);
  doc.text(receiptNum, 163, 22.5, { align: "center" });

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(196, 181, 253);
  doc.text(`Date: ${receiptDate}`, 163, 28.5, { align: "center" });

  // ==========================================
  // 2. BUYER & TRANSACTION DETAILS CARDS (Y: 48 mm)
  // ==========================================
  const cardsY = 48;
  const cardH = 37;
  const cardW = 88;

  // Left Card: Buyer Information
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.roundedRect(14, cardsY, cardW, cardH, 2.5, 2.5, "F");
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(14, cardsY, cardW, cardH, 2.5, 2.5, "D");

  // Card 1 Header Band
  doc.setFillColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.roundedRect(14, cardsY, cardW, 6.5, 2.5, 2.5, "F");
  doc.rect(14, cardsY + 3.5, cardW, 3, "F"); // square bottom corners of header
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.text("BUYER INFORMATION", 19, cardsY + 4.5);

  // Buyer Info Content
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(receipt.buyerName || "Valued Customer", 19, cardsY + 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Email: ${receipt.buyerEmail || "customer@example.com"}`, 19, cardsY + 21);

  // Verified Buyer Pill
  doc.setFillColor(220, 252, 231); // emerald-100
  doc.roundedRect(19, cardsY + 26, 44, 6, 1.5, 1.5, "F");
  doc.setTextColor(deepGreen[0], deepGreen[1], deepGreen[2]);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.text("VERIFIED BUYER", 41, cardsY + 30.5, { align: "center" });

  // Right Card: Transaction & Escrow Details
  const rightCardX = 108;
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.roundedRect(rightCardX, cardsY, cardW, cardH, 2.5, 2.5, "F");
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(rightCardX, cardsY, cardW, cardH, 2.5, 2.5, "D");

  // Card 2 Header Band
  doc.setFillColor(electricPurple[0], electricPurple[1], electricPurple[2]);
  doc.roundedRect(rightCardX, cardsY, cardW, 6.5, 2.5, 2.5, "F");
  doc.rect(rightCardX, cardsY + 3.5, cardW, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.text("TRANSACTION & ESCROW", rightCardX + 5, cardsY + 4.5);

  // Transaction Rows
  const txRowY = (idx) => cardsY + 13 + idx * 7;

  // Row 1: Payment Status
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("Payment Status:", rightCardX + 5, txRowY(0));
  doc.setFont("helvetica", "bold");
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text("VERIFIED & PAID", rightCardX + cardW - 5, txRowY(0), { align: "right" });

  // Row 2: Payment Channel
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("Payment Channel:", rightCardX + 5, txRowY(1));
  doc.setFont("helvetica", "bold");
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(receipt.paymentMethod || "WhatsApp / UPI Escrow", rightCardX + cardW - 5, txRowY(1), { align: "right" });

  // Row 3: Account Delivery
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("Account Delivery:", rightCardX + 5, txRowY(2));
  doc.setFont("helvetica", "bold");
  doc.setTextColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.text("Completed / Instant Handover", rightCardX + cardW - 5, txRowY(2), { align: "right" });

  // ==========================================
  // 3. TABLE OF PURCHASED ITEMS (Y: 90 mm)
  // Total table width = 182 mm (14 mm margins on both sides)
  // ==========================================
  const itemTitle = receipt.accountTitle || "Mobile Legends Premium Account";
  const itemCategory = receipt.accountCategory || "Collector Tier";
  const itemRank = receipt.accountRank || "Mythical Glory";
  const itemSkins = receipt.totalSkins || 0;
  const itemHeroes = receipt.totalHeroes || 0;

  const descText = `${itemTitle}\n` +
    `Tier / Category: ${itemCategory}\n` +
    `Collection Stats: ${itemSkins} Skins\n` +
    `Transfer Protocol: Clean Moonton Bind / Full Email Surrender`;

  const unitPriceFormatted = formatPdfINR(receipt.originalPriceINR || receipt.finalAmountINR || 0);
  const totalAmountFormatted = formatPdfINR(receipt.finalAmountINR || 0);

  const tableData = [
    [
      descText,
      "1",
      unitPriceFormatted,
      totalAmountFormatted
    ]
  ];

  const callAutoTable = (targetDoc, options) => {
    if (typeof targetDoc.autoTable === "function") {
      return targetDoc.autoTable(options);
    }
    if (typeof autoTable === "function") {
      return autoTable(targetDoc, options);
    }
    if (autoTable && typeof autoTable.default === "function") {
      return autoTable.default(targetDoc, options);
    }
  };

  callAutoTable(doc, {
    startY: 90,
    margin: { left: 14, right: 14 },
    head: [["ITEM & ACCOUNT SPECIFICATIONS", "QTY", "LISTED PRICE", "TOTAL AMOUNT"]],
    body: tableData,
    theme: "grid",
    headStyles: {
      fillColor: royalViolet,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
      halign: "left",
      cellPadding: { top: 4, bottom: 4, left: 4, right: 4 },
    },
    columnStyles: {
      0: { cellWidth: 104, halign: "left" },
      1: { cellWidth: 16, halign: "center", fontStyle: "normal" },
      2: { cellWidth: 31, halign: "right", fontStyle: "normal" },
      3: { cellWidth: 31, halign: "right", fontStyle: "bold", textColor: royalViolet }
    },
    styles: {
      fontSize: 8.5,
      cellPadding: { top: 4.5, bottom: 4.5, left: 4, right: 4 },
      textColor: textDark,
      lineColor: [228, 222, 242],
      lineWidth: 0.25,
      valign: "middle"
    }
  });

  // ==========================================
  // 4. FINANCIAL SUMMARY & ESCROW SEAL (SIDE BY SIDE)
  // ==========================================
  const summaryY = doc.lastAutoTable.finalY + 8;
  const blockH = 46;

  // Left Box: Official Zyren Store Escrow Seal / Verification Stamp
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, summaryY, cardW, blockH, 2.5, 2.5, "F");
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, summaryY, cardW, blockH, 2.5, 2.5, "D");

  // Inner dashed stamp border
  doc.setDrawColor(16, 185, 129);
  doc.setLineDashPattern([2, 1.5], 0);
  doc.roundedRect(18, summaryY + 4, cardW - 8, blockH - 8, 2, 2, "D");
  doc.setLineDashPattern([], 0); // reset to solid

  // Seal Title
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.text("ZYREN STORE OFFICIAL ESCROW", 14 + cardW / 2, summaryY + 12, { align: "center" });

  // Large Stamp Text
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(deepGreen[0], deepGreen[1], deepGreen[2]);
  doc.text("VERIFIED & PAID", 14 + cardW / 2, summaryY + 21, { align: "center" });

  // Verification Badges
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("100% Anti-Recovery Buyer Protection Verified", 14 + cardW / 2, summaryY + 28, { align: "center" });
  doc.text("Primary Email Surrender Confirmed", 14 + cardW / 2, summaryY + 33, { align: "center" });

  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(16, 185, 129);
  doc.text(`ESCROW REF: ${receiptNum}`, 14 + cardW / 2, summaryY + 38.5, { align: "center" });

  // Right Box: Financial Summary Box
  doc.setFillColor(250, 248, 254);
  doc.roundedRect(rightCardX, summaryY, cardW, blockH, 2.5, 2.5, "F");
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(rightCardX, summaryY, cardW, blockH, 2.5, 2.5, "D");

  // Summary Rows
  const sumLeft = rightCardX + 6;
  const sumRight = rightCardX + cardW - 6;

  // Subtotal
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("Subtotal / Listed:", sumLeft, summaryY + 9);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(unitPriceFormatted, sumRight, summaryY + 9, { align: "right" });

  // Escrow & Transfer Fee
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("Escrow & Transfer Fee:", sumLeft, summaryY + 16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(16, 185, 129);
  doc.text("FREE (Covered)", sumRight, summaryY + 16, { align: "right" });

  // Divider Line
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.line(sumLeft, summaryY + 21, sumRight, summaryY + 21);

  // Total Paid (Highlighted in bold)
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
  doc.text("Total Paid:", sumLeft, summaryY + 29);

  doc.setFontSize(12);
  doc.setTextColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.text(totalAmountFormatted, sumRight, summaryY + 29, { align: "right" });

  // USD Equivalent
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("USD Equivalent:", sumLeft, summaryY + 36);

  const usdValue = formatPdfUSD(receipt.finalAmountUSD || Math.round((receipt.finalAmountINR || 0) * 0.012));
  doc.setFont("helvetica", "bold");
  doc.text(`~ ${usdValue} USD`, sumRight, summaryY + 36, { align: "right" });

  // Payment Currency Notice
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text("Settlement Currency: INR (Indian Rupee)", sumLeft, summaryY + 41.5);

  // ==========================================
  // 5. BUYER PROTECTION & WARRANTY BOX (Y: summaryY + 52)
  // ==========================================
  const msgY = summaryY + 52;
  const msgH = 28;

  doc.setFillColor(245, 243, 255); // #f5f3ff
  doc.roundedRect(14, msgY, 182, msgH, 2.5, 2.5, "F");
  doc.setDrawColor(221, 214, 254);
  doc.roundedRect(14, msgY, 182, msgH, 2.5, 2.5, "D");

  // Left vertical accent bar
  doc.setFillColor(electricPurple[0], electricPurple[1], electricPurple[2]);
  doc.roundedRect(14, msgY, 3, msgH, 1.5, 1.5, "F");

  // Title
  doc.setTextColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("ZYREN STORE BUYER PROTECTION & LIFETIME GUARANTEE", 21, msgY + 7);

  // Policy Text Lines
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(
    "1. Clean Moonton Surrender: All 3rd-party logins (Facebook, Google, TikTok, Apple) unlinked. Full email access transferred.",
    21,
    msgY + 13
  );
  doc.text(
    "2. Anti-Recovery Escrow: Funds released to seller only after verified buyer inspection and complete credential handover.",
    21,
    msgY + 18
  );
  doc.text(
    "3. Dedicated Escrow Support: For any questions or post-purchase support, contact us directly via WhatsApp (+91 70053 22423).",
    21,
    msgY + 23
  );

  // ==========================================
  // 6. SECURITY WATERMARK & FOOTER (Y: 266 to 286 mm)
  // ==========================================
  const footerY = 268;

  // Divider Line
  doc.setDrawColor(228, 222, 242);
  doc.line(14, footerY, 196, footerY);

  // Digital Security Hash line
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(electricPurple[0], electricPurple[1], electricPurple[2]);
  const secHash = `SEC-VERIFIED-${receiptNum.replace(/[^A-Z0-9]/gi, "")}-TX99`;
  doc.text(`DIGITAL RECEIPT CODE: ${secHash}`, 14, footerY + 5);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(16, 185, 129);
  doc.text("DIGITALLY SIGNED & VERIFIED TRANSACTION", 196, footerY + 5, { align: "right" });

  // Official notice
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text("Official electronic receipt issued by Zyren Store. All rights reserved. Keep this document for your records.", 14, footerY + 10);
  doc.text("Support: Zyrenstoremlbb@gmail.com  |  WhatsApp: +91 70053 22423  |  zyrenstore.in", 14, footerY + 14);

  // Synk Studio Developer Credit
  doc.setFont("helvetica", "bold");
  doc.setTextColor(royalViolet[0], royalViolet[1], royalViolet[2]);
  doc.text("Developed By SYNK STUDIO (synkstudio.in)", 196, footerY + 14, { align: "right" });

  return doc;
}

/**
 * Trigger immediate client-side download of receipt PDF
 */
export function downloadReceiptPDF(receipt) {
  const doc = generateReceiptPDF(receipt);
  const filename = `${receipt.receiptNumber || "ZyrenStore-Receipt"}.pdf`;
  doc.save(filename);
}

/**
 * Get PDF as Base64 data string (to attach to Brevo email via backend)
 */
export function getReceiptPDFBase64(receipt) {
  const doc = generateReceiptPDF(receipt);
  return doc.output("datauristring").split(",")[1];
}
