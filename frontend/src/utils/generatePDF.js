import jsPDF from "jspdf";

export function generateOwnershipPDF(land) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Government of India", 105, 20, { align: "center" });
  doc.text("Land Ownership Certificate", 105, 30, { align: "center" });

  doc.setFontSize(12);
  doc.line(20, 35, 190, 35);

  let y = 50;
  const gap = 10;

  doc.text(`Land ID: ${land.id}`, 20, y); y += gap;
  doc.text(`Owner Name: ${land.ownerName}`, 20, y); y += gap;
  doc.text(`Wallet Address: ${land.owner}`, 20, y); y += gap;
  doc.text(`Location: ${land.location}`, 20, y); y += gap;
  doc.text(`Survey Number: ${land.surveyNo}`, 20, y); y += gap;
  doc.text(`Area: ${land.area} sq.ft`, 20, y); y += gap;
  doc.text(`Price: ₹${land.price}`, 20, y); y += gap;

  doc.text(
    `Status: ${land.revoked ? "Revoked" : land.verified ? "Verified" : "Pending"}`,
    20,
    y
  );

  doc.line(20, y + 20, 80, y + 20);
  doc.text("Authorized Signatory", 20, y + 30);

  doc.save(`Land_${land.id}_Certificate.pdf`);
}
