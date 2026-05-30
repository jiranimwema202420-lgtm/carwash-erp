import { Booking, Ticket } from "@/types/models";

/**
 * Loads a QR code image as base64 using Canvas for embedding in the PDF.
 */
const getQRBase64 = (qrCodeString: string): Promise<string> => {
  return new Promise((resolve) => {
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrCodeString)}`;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } else {
        resolve("");
      }
    };
    img.onerror = () => {
      resolve("");
    };
    img.src = url;
  });
};

export interface DownloadTicketParams {
  booking: Booking;
  ticket: Ticket;
  serviceName: string;
}

/**
 * Generates an elegant, high-contrast, printable PDF ticket/receipt and triggers a direct browser download.
 */
export async function downloadTicketPDF({ booking, ticket, serviceName }: DownloadTicketParams): Promise<boolean> {
  if (typeof window === "undefined") return false;

  try {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const qrBase64 = await getQRBase64(ticket.qrCodeString);

    // 1. Theme Color System (Premium Slate Dark & Accent Neon Blue)
    const primaryColor = [17, 24, 39]; // Slate Dark (#111827)
    const accentColor = [6, 182, 212];  // Neon Cyan (#06b6d4)
    const greyColor = [107, 114, 128]; // Grey (#6b7280)
    const lightBgColor = [249, 250, 251]; // Off-White (#f9fafb)
    const borderColor = [229, 231, 235]; // Light border (#e5e7eb)

    // 2. Vector Framing & Aesthetics
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 15, "F"); // Header Bar
    doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.rect(0, 15, 210, 1.5, "F"); // Cyan Highlight strip

    // Decorative Watermark border
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.3);
    doc.rect(10, 25, 190, 252); // Border boundary

    // 3. Header Typography
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("AUTOGLOW SERVICES", 20, 42);

    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("OFFICIAL DIGITAL PASS & RECEIPT", 20, 47);

    // Divider Line
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 52, 190, 52);

    // 4. Booking Reference Details
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("BOOKING REFERENCE", 20, 62);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text(booking.id.toUpperCase(), 20, 69);

    // Metadata Left Column
    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    
    doc.text("CUSTOMER NAME", 20, 80);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(booking.customerName, 20, 85);

    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("TELEPHONE NUMBER", 20, 94);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(booking.phoneNumber || "Not provided", 20, 99);

    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("SCHEDULED PACKAGE", 20, 108);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(serviceName, 20, 113);

    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("DATE & TIMING SLOT", 20, 122);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(`${booking.date} at ${booking.timeSlot}`, 20, 127);

    // 5. QR Code Insertion (Right Column)
    if (qrBase64) {
      // Rounded Card Background for QR
      doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
      doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
      doc.rect(130, 60, 50, 50); // Background box
      doc.addImage(qrBase64, "PNG", 132, 62, 46, 46);

      // Ticket scan label
      doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text("GATE CHECK-IN SIGNATURE", 155, 114, { align: "center" });
      doc.setFont("helvetica", "bold");
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(ticket.qrCodeString, 155, 118, { align: "center" });
    }

    // Divider Line 2
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 137, 190, 137);

    // 6. Detailed Billing Invoices Table
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("BILLING & TRANSACTION INVOICE", 20, 146);

    // Table Header
    doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
    doc.rect(20, 152, 170, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.text("ITEM DESCRIPTION", 25, 157);
    doc.text("QTY", 120, 157, { align: "center" });
    doc.text("PRICE", 145, 157, { align: "right" });
    doc.text("TOTAL", 185, 157, { align: "right" });

    // Table Row
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.3);
    doc.line(20, 160, 190, 160);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "normal");
    doc.text(serviceName, 25, 167);
    doc.text("1", 120, 167, { align: "center" });
    doc.text(`KES ${booking.totalAmount.toLocaleString()}`, 145, 167, { align: "right" });
    doc.text(`KES ${booking.totalAmount.toLocaleString()}`, 185, 167, { align: "right" });
    doc.line(20, 172, 190, 172);

    // Calculations Summary Box
    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Subtotal:", 135, 182, { align: "right" });
    doc.text("Govt VAT (16%):", 135, 189, { align: "right" });
    doc.text("Transaction Fees:", 135, 196, { align: "right" });
    
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    const subtotal = Math.round(booking.totalAmount / 1.16);
    const vat = booking.totalAmount - subtotal;
    doc.text(`KES ${subtotal.toLocaleString()}`, 185, 182, { align: "right" });
    doc.text(`KES ${vat.toLocaleString()}`, 185, 189, { align: "right" });
    doc.text("KES 0", 185, 196, { align: "right" });

    doc.line(125, 201, 190, 201);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text("Total Paid:", 135, 208, { align: "right" });
    doc.text(`KES ${booking.totalAmount.toLocaleString()}`, 185, 208, { align: "right" });

    // 7. Payment Verification details
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(9);
    doc.text("Payment Method:", 20, 182);
    doc.setFont("helvetica", "normal");
    doc.text("Safaricom M-Pesa STK", 55, 182);

    doc.setFont("helvetica", "bold");
    doc.text("Receipt Code:", 20, 189);
    doc.setFont("helvetica", "normal");
    doc.setFont("courier", "bold");
    doc.text(booking.mpesaReceiptNumber || "TXN_PENDING", 55, 189);

    doc.setFont("helvetica", "bold");
    doc.text("Payment Status:", 20, 196);
    doc.setTextColor(0, 128, 0); // Green
    doc.setFont("helvetica", "bold");
    doc.text("SUCCESSFUL / VERIFIED", 55, 196);

    // 8. Terms & Conditions Footer
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 222, 190, 222);

    doc.setTextColor(greyColor[0], greyColor[1], greyColor[2]);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    
    doc.text("IMPORTANT INSTRUCTIONS FOR ENTRY & VALIDATION:", 20, 230);
    doc.text("1. Present this digital ticket QR code in your portal or mobile screen at the entrance barrier gate.", 20, 235);
    doc.text("2. The smart reader scanners at Kamulu and Brookshine facilities will validate the signature and open the gate automatically.", 20, 240);
    doc.text("3. For washing and home deep cleanings, show this ticket code to the technician lead assigned to your vehicle.", 20, 245);
    doc.text("4. Cancellations and reschedules are fully supported without charge up to 2 hours prior to the reservation slot.", 20, 250);

    // Base bar branding
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(10, 267, 190, 10, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text("WWW.AUTOGLOWSERVICES.CO.KE", 105, 273.5, { align: "center" });

    doc.save(`autoglow-ticket-${booking.id.toLowerCase()}.pdf`);
    return true;
  } catch (err) {
    console.error("PDF generation failed:", err);
    return false;
  }
}
