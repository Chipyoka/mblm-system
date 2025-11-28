import { useState, useEffect } from "react";
import { QrCode } from "lucide-react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import useAuthStore from "../stores/useAuthStore";

const BooksTable = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();

  // Fetch books from backend
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/books?page=1&limit=100`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to fetch books');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch books');
      }

      const booksData = result.data || [];
      
      // Transform backend data to match the EXACT same format as original
      const transformedBooks = booksData.map((book, index) => ({
        id: book.id, // Keep the actual book ID
        book_id: `${book.id}`, // Generate book_id for display
        title: book.title || "Untitled",
        author: book.author || "Unknown Author",
        year: book.publication_year?.toString() || "Unknown",
        edition: book.edition || "",
        stock: book.stock || 0
      }));

      setBooks(transformedBooks);

    } catch (error) {
      console.error('Error fetching books:', error);
      toast.error(error.message || 'Failed to load books');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  // NEW QR CODE GENERATOR (REAL QR, using qrcode library) - PRESERVED EXACTLY
  const generateQRCode = async (text) => {
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        width: 256,
        margin: 1,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      });

      return dataUrl;
    } catch (err) {
      console.error("Failed to generate QR Code:", err);
      throw err;
    }
  };

  // SINGLE BOOK PDF GENERATION - PRESERVED EXACTLY
  const generateSingleBookPDF = async (book) => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(book.title, 105, 20, { align: "center" });

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`ID: ${book.book_id}`, 105, 30, { align: "center" });

      // Get real QR code - USING THE EXACT SAME book.book_id AS BEFORE
      const qrDataUrl = await generateQRCode(book.book_id);

      const qrSize = 100;
      const pageWidth = doc.internal.pageSize.getWidth();
      const xPosition = (pageWidth - qrSize) / 2;

      doc.addImage(qrDataUrl, "PNG", xPosition, 40, qrSize, qrSize);

      doc.save(`book-${book.book_id}-qrcode.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      throw error;
    }
  };

  // MULTI-BOOK PDF GENERATION - PRESERVED EXACTLY
  const generateMultipleBooksPDF = async (books) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      let yPosition = 20;

      for (let i = 0; i < books.length; i++) {
        const book = books[i];

        if (i > 0 && yPosition > pageHeight - 120) {
          doc.addPage();
          yPosition = 20;
        }

        const title =
          book.title.length > 40 ? book.title.substring(0, 40) + "..." : book.title;

        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(title, 20, yPosition);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`ID: ${book.book_id}`, 20, yPosition + 8);

        const qrDataUrl = await generateQRCode(book.book_id);

        doc.addImage(qrDataUrl, "PNG", 20, yPosition + 15, 80, 80);

        if (i < books.length - 1) {
          yPosition += 110;
          doc.setDrawColor(200, 200, 200);
          doc.line(20, yPosition - 10, pageWidth - 20, yPosition - 10);
        } else {
          yPosition += 100;
        }
      }

      doc.save("books-qrcodes.pdf");
    } catch (error) {
      console.error("Error generating multiple PDFs:", error);
      throw error;
    }
  };

  const handleGetQRCode = async (bookId) => {
    try {
      console.log(`Generate QR code for (ID: ${bookId})`);

      const book = books.find((b) => b.book_id === bookId);
      if (!book) throw new Error("Book not found");

      await generateSingleBookPDF(book);
      toast.success(`QR Code Generated for ${bookId}`);
    } catch (error) {
      toast.error(`Failed to generate code for ${bookId}`);
    }
  };

  const handleGetAllQRCode = async () => {
    try {
      console.log("Generate QR codes for all books");
      await generateMultipleBooksPDF(books);
      toast.success("QR Codes for all books generated successfully!");
    } catch (error) {
      toast.error("Failed to generate codes for all books");
    }
  };

  const getStatus = (stock) => (stock === 0 ? "borrowed" : "available");

  const getStatusBadge = (stock) => {
    const status = getStatus(stock);
    return status === "available" ? (
      <span className="px-2 py-1 rounded-sm text-xs font-medium bg-green-100 text-green-800">
        Available
      </span>
    ) : (
      <span className="px-2 py-1 rounded-sm text-xs font-medium bg-red-100 text-red-800">
        Borrowed
      </span>
    );
  };

  const getStockBadge = (stock) => {
    if (stock === 0) {
      return (
        <span className="px-2 py-1 rounded-sm text-xs font-medium bg-red-100 text-red-800">
          Out of Stock
        </span>
      );
    } else if (stock <= 2) {
      return (
        <span className="px-2 py-1 rounded-sm text-xs font-medium bg-yellow-100 text-yellow-800">
          {stock} in stock
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 rounded-sm text-xs font-medium bg-blue-100 text-blue-800">
          {stock} in stock
        </span>
      );
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="flex justify-center items-center py-12">
          <p className="text-sm text-gray-500">Loading books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Books Inventory</h3>
          <p className="text-sm text-gray-600 mt-1">Manage and track book inventory</p>
        </div>

        <div>
          <button
            onClick={handleGetAllQRCode}
            disabled={books.length === 0}
            className={`px-4 py-2 rounded-sm bg-blue-400 text-white hover:bg-blue-500 transition-colors duration-200 flex items-center gap-2 ${
              books.length === 0 ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            <QrCode className="w-4 h-4" />
            Generate All QR Codes
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Book ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Author
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Year
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Edition
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-200">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {book.book_id}
                </td>

                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                  <div className="truncate" title={book.title}>
                    {book.title}
                  </div>
                </td>

                <td className="px-6 py-4 text-sm text-gray-700">{book.author}</td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {book.year}
                </td>

                <td className="px-6 py-4 text-sm text-gray-700">
                  {book.edition || "-"}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(book.stock)}</td>

                <td className="px-6 py-4 whitespace-nowrap">{getStockBadge(book.stock)}</td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => handleGetQRCode(book.book_id)}
                    className="px-3 py-2 rounded-sm text-sm bg-blue-400 text-white hover:bg-blue-500 transition-colors duration-200 flex items-center gap-2"
                  >
                    <QrCode className="w-4 h-4" />
                    Get QR Code
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {books.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-sm">No books found</p>
        </div>
      )}

      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-600">
          Showing <span className="font-medium">{books.length}</span> books
        </p>
      </div>
    </div>
  );
};

export default BooksTable;