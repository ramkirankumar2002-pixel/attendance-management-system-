import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const exportToPDF = (stats, userName) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(79, 70, 229); // Primary color
  doc.text('AttendTrack - Attendance Report', 14, 22);
  
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Student: ${userName}`, 14, 32);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 38);
  
  // Table
  const tableData = stats.map(s => [
    s.name,
    s.code,
    s.type,
    s.attended,
    s.total,
    `${s.pct}%`
  ]);
  
  doc.autoTable({
    startY: 45,
    head: [['Subject', 'Code', 'Type', 'Attended', 'Total', 'Percentage']],
    body: tableData,
    headStyles: { fillColor: [79, 70, 229] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  
  const finalY = doc.lastAutoTable.finalY + 10;
  const overallPct = Math.round(stats.reduce((s, x) => s + x.attended, 0) / stats.reduce((s, x) => s + x.total, 0) * 100);
  
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text(`Overall Attendance Rate: ${overallPct || 0}%`, 14, finalY);
  
  doc.save('Attendance_Report.pdf');
};

export const exportToExcel = (stats) => {
  const data = stats.map(s => ({
    'Subject': s.name,
    'Code': s.code,
    'Type': s.type,
    'Attended': s.attended,
    'Total': s.total,
    'Percentage': `${s.pct}%`
  }));
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
  XLSX.writeFile(workbook, 'Attendance_Report.xlsx');
};
