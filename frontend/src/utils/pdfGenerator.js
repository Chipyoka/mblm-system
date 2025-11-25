// utils/pdfGenerator.js
import jsPDF from 'jspdf';

// Generate PDF for single book with actual QR code
export const generateSingleBookPDF = async (book, qrCodeDataUrl) => {
  const doc = new jsPDF();
  
  // Set up PDF document
  doc.setFont('helvetica');
  
  // Add book title (centered)
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text(book.title, 105, 20, { align: 'center' });
  
  // Add book ID
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text(`ID: ${book.book_id}`, 105, 30, { align: 'center' });
  
  // Add actual QR code if available
  if (qrCodeDataUrl) {
    const qrSize = 100;
    const pageWidth = doc.internal.pageSize.getWidth();
    const xPosition = (pageWidth - qrSize) / 2;
    doc.addImage(qrCodeDataUrl, 'PNG', xPosition, 40, qrSize, qrSize);
  }
  
  // Save the PDF
  doc.save(`book-${book.book_id}-qrcode.pdf`);
};

// Generate PDF for multiple books with actual QR codes
export const generateMultipleBooksPDF = async (booksWithQRData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  let yPosition = 20; // Start position
  
  booksWithQRData.forEach((book, index) => {
    // Add new page if needed (except for first book)
    if (index > 0 && yPosition > pageHeight - 120) {
      doc.addPage();
      yPosition = 20;
    }
    
    // Add book title (truncate if too long)
    const title = book.title.length > 40 ? book.title.substring(0, 40) + '...' : book.title;
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(title, 20, yPosition);
    
    // Add book ID
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`ID: ${book.book_id}`, 20, yPosition + 8);
    
    // Add actual QR code if available
    if (book.qrCodeDataUrl) {
      doc.addImage(book.qrCodeDataUrl, 'PNG', 20, yPosition + 15, 80, 80);
    }
    
    // Add separator line (except for last book)
    if (index < booksWithQRData.length - 1) {
      yPosition += 110;
      doc.setDrawColor(200, 200, 200);
      doc.line(20, yPosition - 10, pageWidth - 20, yPosition - 10);
    } else {
      yPosition += 100;
    }
  });
  
  doc.save('books-qrcodes.pdf');
};