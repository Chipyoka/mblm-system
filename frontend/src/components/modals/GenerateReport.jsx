import { useState } from "react";
import { toast } from "react-toastify";
import useAuthStore from "../../stores/useAuthStore";

const GenerateReport = ({ onReportGenerated }) => {
  const [reportType, setReportType] = useState("borrowing");
  const [dateRange, setDateRange] = useState("week");
  const [loading, setLoading] = useState(false);
  const { token } = useAuthStore();

  const reportTypes = [
    { value: "borrowing", label: "Borrowing Activity" },
    { value: "reservations", label: "Reservations" },
    { value: "transfers", label: "Book Transfers" },
    { value: "users", label: "User Activity" },
    { value: "inventory", label: "Inventory Summary" }
  ];

  const dateRanges = [
    { value: "week", label: "Last Week" },
    { value: "month", label: "Last Month" },
    { value: "quarter", label: "Last Quarter" },
    { value: "year", label: "Last Year" },
    { value: "custom", label: "Custom Range" }
  ];

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      // Simulate report generation - you can implement actual PDF/Excel generation here
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/generate-report`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            report_type: reportType,
            date_range: dateRange,
            format: 'pdf' // or 'excel'
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to generate report');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to generate report');
      }

      toast.success(`Report generated successfully!`);
      onReportGenerated();

    } catch (error) {
      console.error('Error generating report:', error);
      toast.error(error.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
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
            Date Range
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

        {/* Custom Date Range (conditional) */}
        {dateRange === "custom" && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                className="w-full rounded-sm border border-gray-300 px-3 py-2 focus:outline-none focus:border-blue-400 transition-colors duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                className="w-full rounded-sm border border-gray-300 px-3 py-2 focus:outline-none focus:border-blue-400 transition-colors duration-200"
              />
            </div>
          </div>
        )}

        {/* Report Description */}
        <div className="bg-blue-50 border border-blue-200 rounded-sm p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Report Includes:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            {reportType === "borrowing" && (
              <>
                <li>• Total books borrowed</li>
                <li>• Most popular books</li>
                <li>• Borrowing trends</li>
                <li>• Overdue books</li>
              </>
            )}
            {reportType === "reservations" && (
              <>
                <li>• Reservation statistics</li>
                <li>• Pickup rates</li>
                <li>• Cancellation rates</li>
                <li>• Popular reserved books</li>
              </>
            )}
            {reportType === "transfers" && (
              <>
                <li>• Inter-branch transfers</li>
                <li>• Transfer completion rates</li>
                <li>• Popular transfer routes</li>
              </>
            )}
            {reportType === "users" && (
              <>
                <li>• User activity summary</li>
                <li>• New registrations</li>
                <li>• Most active users</li>
              </>
            )}
            {reportType === "inventory" && (
              <>
                <li>• Current stock levels</li>
                <li>• Book availability</li>
                <li>• Popular genres</li>
                <li>• Low stock alerts</li>
              </>
            )}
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
            onClick={handleGenerateReport}
            disabled={loading}
            className="px-4 py-2 bg-green-400 text-white rounded-sm hover:bg-green-500 disabled:bg-green-300 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateReport;