import { useState } from "react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import useAuthStore from "../../stores/useAuthStore";

const GenerateReport = ({ onReportGenerated }) => {
  const [reportType, setReportType] = useState("summary");
  const [dateRange, setDateRange] = useState("month");
  const [loading, setLoading] = useState(false);
  const { token } = useAuthStore();

  const reportTypes = [
    { value: "summary", label: "Library Summary" },
    { value: "borrowing", label: "Borrowing Activity" },
    { value: "inventory", label: "Inventory Report" },
    { value: "users", label: "User Activity" }
  ];

  const dateRanges = [
    { value: "week", label: "Last Week" },
    { value: "month", label: "Last Month" },
    { value: "quarter", label: "Last Quarter" },
    { value: "year", label: "Last Year" }
  ];

  const fetchDataForReport = async () => {
    try {
      // Fetch dashboard totals
      const dashboardResponse = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/analytics/dashboard-totals`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const dashboardResult = await dashboardResponse.json();

      // Fetch chart data for trends
      const chartResponse = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/analytics/chart-data?weeks=12`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const chartResult = await chartResponse.json();

      // Fetch popular books
      const popularBooksResponse = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/analytics/popular-books?limit=10`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const popularBooksResult = await popularBooksResponse.json();

      // Fetch recent transactions for activity
      const transactionsResponse = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/transactions/branch-transactions?limit=20`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const transactionsResult = await transactionsResponse.json();

      return {
        dashboard: dashboardResult.success ? dashboardResult.data : null,
        chart: chartResult.success ? chartResult.data : null,
        popularBooks: popularBooksResult.success ? popularBooksResult.data : null,
        transactions: transactionsResult.success ? transactionsResult.data : null
      };

    } catch (error) {
      console.error('Error fetching report data:', error);
      throw new Error('Failed to gather data for report');
    }
  };

    const generatePDFReport = async () => {
    setLoading(true);
    try {
        const data = await fetchDataForReport();
        const { user: currentUser } = useAuthStore.getState(); // Get current user from store
        
        // Create PDF document
        const doc = new jsPDF();
        let yPosition = 20;

        // Title
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text("Library Management System Report", 20, yPosition);
        yPosition += 15;

        // Report details
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text(`Report Type: ${reportTypes.find(r => r.value === reportType)?.label}`, 20, yPosition);
        yPosition += 8;
        doc.text(`Date Range: ${dateRanges.find(d => d.value === dateRange)?.label}`, 20, yPosition);
        yPosition += 8;
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, yPosition);
        yPosition += 20;

        // Summary Section
        if (data.dashboard) {
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Library Summary", 20, yPosition);
        yPosition += 12;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Total System Users: ${data.dashboard.system_users || 0}`, 25, yPosition);
        yPosition += 8;
        doc.text(`Books Available: ${data.dashboard.books_available || 0}`, 25, yPosition);
        yPosition += 8;
        doc.text(`Active Book Transfers: ${data.dashboard.book_transfers || 0}`, 25, yPosition);
        yPosition += 8;
        doc.text(`Books Due for Return: ${data.dashboard.books_due || 0}`, 25, yPosition);
        yPosition += 15;
        }

        // Popular Books Section
        if (data.popularBooks && data.popularBooks.length > 0) {
        // Check if we need a new page
        if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
        }

        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Most Popular Books", 20, yPosition);
        yPosition += 12;

        doc.setFontSize(10);
        data.popularBooks.slice(0, 5).forEach((book, index) => {
            doc.text(`${index + 1}. ${book.title} - ${book.author}`, 25, yPosition);
            yPosition += 8;
            if (book.borrow_count) {
            doc.text(`   Borrowed ${book.borrow_count} times`, 30, yPosition);
            yPosition += 8;
            }
        });
        yPosition += 10;
        }

        // Recent Activity Section
        if (data.transactions && data.transactions.length > 0) {
        // Check if we need a new page
        if (yPosition > 220) {
            doc.addPage();
            yPosition = 20;
        }

        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Recent Activity", 20, yPosition);
        yPosition += 12;

        doc.setFontSize(8);
        data.transactions.slice(0, 10).forEach((transaction, index) => {
            const user = transaction.transaction_user?.full_name || 'Unknown User';
            const book = transaction.transaction_book?.title || 'Unknown Book';
            const type = transaction.type;
            const date = new Date(transaction.created_at).toLocaleDateString();
            
            const line = `${index + 1}. ${user} - ${book} (${type}) - ${date}`;
            
            // Split long lines
            if (line.length > 60) {
            const firstPart = line.substring(0, 60);
            const secondPart = line.substring(60);
            doc.text(firstPart, 25, yPosition);
            yPosition += 6;
            doc.text(secondPart, 30, yPosition);
            } else {
            doc.text(line, 25, yPosition);
            }
            yPosition += 8;

            if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
            }
        });
        }

        // Analytics Insights Section
        if (data.chart) {
        if (yPosition > 200) {
            doc.addPage();
            yPosition = 20;
        }

        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Analytics Insights", 20, yPosition);
        yPosition += 12;

        doc.setFontSize(10);
        if (data.chart.datasets && data.chart.datasets.length >= 2) {
            const borrowedData = data.chart.datasets[0].data || [];
            const returnedData = data.chart.datasets[1].data || [];
            
            const totalBorrowed = borrowedData.reduce((a, b) => a + b, 0);
            const totalReturned = returnedData.reduce((a, b) => a + b, 0);
            const netChange = totalBorrowed - totalReturned;

            doc.text(`Total Books Borrowed (12 weeks): ${totalBorrowed}`, 25, yPosition);
            yPosition += 8;
            doc.text(`Total Books Returned (12 weeks): ${totalReturned}`, 25, yPosition);
            yPosition += 8;
            doc.text(`Net Circulation: ${netChange >= 0 ? '+' : ''}${netChange}`, 25, yPosition);
            yPosition += 8;
            
            if (borrowedData.length > 0) {
            const avgWeeklyBorrows = (totalBorrowed / borrowedData.length).toFixed(1);
            doc.text(`Average Weekly Borrows: ${avgWeeklyBorrows}`, 25, yPosition);
            yPosition += 8;
            }
        }
        }

        // Footer on every page
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        
        // Left side: Page info and system
        doc.text(`Page ${i} of ${pageCount} - MBLMS`, 20, 285);
        
        // Center: Confidential notice
        doc.text(`Confidential - Library Management System`, 80, 285);
        
        // Right side: Generated by info
        const generatedBy = `Generated by: ${currentUser?.full_name || 'System Admin'}`;
        const generatedEmail = `Email: ${currentUser?.email || 'N/A'}`;
        
        doc.text(generatedBy, 150, 285);
        doc.text(generatedEmail, 150, 289);
        }

        // Save the PDF
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        doc.save(`library-report-${timestamp}.pdf`);

        toast.success('PDF report generated successfully!');
        onReportGenerated();

    } catch (error) {
        console.error('Error generating PDF report:', error);
        toast.error(error.message || 'Failed to generate report');
    } finally {
        setLoading(false);
    }
    };

  const getReportDescription = () => {
    const descriptions = {
      summary: "Comprehensive overview including library statistics, popular books, recent activity, and analytics insights.",
      borrowing: "Detailed borrowing patterns, return rates, and circulation statistics over time.",
      inventory: "Current stock levels, book availability, and inventory management insights.",
      users: "User activity patterns, registration trends, and member engagement metrics."
    };
    return descriptions[reportType] || "General library activity and performance report.";
  };

  return (
    <div className="p-4">
      <div className="space-y-6">
        {/* Report Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Report Type
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full rounded-sm border border-gray-300 px-3 py-2 focus:outline-none focus:border-blue-400 transition-colors duration-200"
          >
            {reportTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Time Period
          </label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="w-full rounded-sm border border-gray-300 px-3 py-2 focus:outline-none focus:border-blue-400 transition-colors duration-200"
          >
            {dateRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {/* Report Preview */}
        <div className="bg-blue-50 border border-blue-200 rounded-sm p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Report Contents:</h4>
          <p className="text-sm text-blue-700 mb-3">{getReportDescription()}</p>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Library statistics and key metrics</li>
            <li>• Popular books and circulation data</li>
            <li>• Recent user activity and transactions</li>
            <li>• Analytics insights and trends</li>
            <li>• Professional PDF format with timestamps</li>
          </ul>
        </div>

        {/* Generate Button */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => onReportGenerated()}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-sm hover:bg-gray-50 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={generatePDFReport}
            disabled={loading}
            className="px-4 py-2 bg-green-400 text-white rounded-sm hover:bg-green-500 disabled:bg-green-300 disabled:cursor-not-allowed transition-colors duration-200 flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Generating...
              </>
            ) : (
              'Generate PDF Report'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateReport;