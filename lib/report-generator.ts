import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

interface LivestockReportRow {
  tag_number?: string | null
  species?: string | null
  weight?: number | string | null
  status?: string | null
}

interface CropReportRow {
  name?: string | null
  current_crop?: string | null
  size_acres?: number | string | null
  status?: string | null
}

interface UniversalReportData {
  title: string
  livestock?: LivestockReportRow[]
  crops?: CropReportRow[]
}

export const generateUniversalReport = (data: UniversalReportData) => {
  const doc = new jsPDF()
  doc.setFontSize(22)
  doc.setTextColor(30, 41, 59)
  doc.text(data.title, 14, 22)

  let currentY = 35

  if (data.livestock?.length) {
    doc.setFontSize(14)
    doc.setTextColor(0)
    doc.text("Livestock Inventory", 14, currentY)
    autoTable(doc, {
      startY: currentY + 5,
      head: [["Tag", "Species", "Weight (kg)", "Status"]],
      body: data.livestock.map((animal) => [
        animal.tag_number || "—",
        animal.species || "—",
        animal.weight ?? "—",
        animal.status || "—",
      ]),
      headStyles: { fillColor: [37, 99, 235] },
    })
    // jspdf-autotable adds lastAutoTable to the jsPDF instance at runtime.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    currentY = (doc as any).lastAutoTable.finalY + 15
  }

  if (data.crops?.length) {
    doc.setFontSize(14)
    doc.setTextColor(0)
    doc.text("Field and Crop Records", 14, currentY)
    autoTable(doc, {
      startY: currentY + 5,
      head: [["Field", "Crop", "Area (acres)", "Status"]],
      body: data.crops.map((field) => [
        field.name || "—",
        field.current_crop || "Fallow",
        field.size_acres ?? "—",
        field.status || "—",
      ]),
      headStyles: { fillColor: [16, 185, 129] },
    })
  }

  doc.save(`${data.title.toLowerCase().replace(/\s+/g, "-")}.pdf`)
}
