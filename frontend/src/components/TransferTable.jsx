import { useState } from "react";
import { ArrowUp, ArrowDown, Calendar } from "lucide-react";

const TransferTable = () => {
  const [transfers, setTransfers] = useState([
    {
      id: 1,
      sn: 1,
      bookTitle: "The Great Gatsby",
      type: "out",
      toBranch: "Uptown",
      date: "2024-01-15",
      status: "returned"
    },
    {
      id: 2,
      sn: 2,
      bookTitle: "To Kill a Mockingbird",
      type: "in",
      toBranch: "Midtown",
      date: "2024-01-14",
      status: "borrowed and due"
    },
    {
      id: 3,
      sn: 3,
      bookTitle: "1984",
      type: "out",
      toBranch: "Eastside",
      date: "2024-01-13",
      status: "pending pickup"
    },
    {
      id: 4,
      sn: 4,
      bookTitle: "Pride and Prejudice",
      type: "in",
      toBranch: "Downtown",
      date: "2024-01-12",
      status: "returned"
    },
    {
      id: 5,
      sn: 5,
      bookTitle: "Moby Dick",
      type: "out",
      toBranch: "Westside",
      date: "2024-01-11",
      status: "canceled"
    },
    {
      id: 6,
      sn: 6,
      bookTitle: "The Catcher in the Rye",
      type: "in",
      toBranch: "Uptown",
      date: "2024-01-10",
      status: "borrowed and due"
    },
    {
      id: 7,
      sn: 7,
      bookTitle: "Brave New World",
      type: "out",
      toBranch: "Midtown",
      date: "2024-01-09",
      status: "returned"
    },
    {
      id: 8,
      sn: 8,
      bookTitle: "The Hobbit",
      type: "in",
      toBranch: "Eastside",
      date: "2024-01-08",
      status: "pending pickup"
    },
    {
      id: 9,
      sn: 9,
      bookTitle: "Harry Potter",
      type: "out",
      toBranch: "Downtown",
      date: "2024-01-07",
      status: "pending pickup"
    },
    {
      id: 10,
      sn: 10,
      bookTitle: "The Lord of the Rings",
      type: "in",
      toBranch: "Westside",
      date: "2024-01-06",
      status: "returned"
    }
  ]);

  const getTypeIcon = (type) => {
    if (type === "in") return <ArrowDown className="w-4 h-4 text-green-500" />;
    if (type === "out") return <ArrowUp className="w-4 h-4 text-blue-500" />;
    return null;
  };

  const getTypeText = (type) => {
    return type === "in" ? "Incoming" : "Outgoing";
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      returned: { color: "bg-green-100 text-green-800", text: "Returned" },
      "borrowed and due": { color: "bg-red-100 text-red-800", text: "Borrowed & Due" },
      "pending pickup": { color: "bg-yellow-100 text-yellow-800", text: "Pending Pickup" },
      canceled: { color: "bg-gray-100 text-gray-800", text: "Canceled" }
    };
    
    const config = statusConfig[status] || { color: "bg-gray-100 text-gray-800", text: status };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Table Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-800">Recent Transfers</h3>
        </div>
        <p className="text-sm text-gray-600 mt-1">Last 10 book transfers and borrows</p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SN
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Book Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                To Branch
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transfers.map((transfer) => (
              <tr key={transfer.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {transfer.sn}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                  <div className="truncate" title={transfer.bookTitle}>
                    {transfer.bookTitle}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(transfer.type)}
                    <span className="text-sm text-gray-700">
                      {getTypeText(transfer.type)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {transfer.toBranch}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(transfer.date)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(transfer.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {transfers.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-sm">No transfer records found</p>
        </div>
      )}

      {/* Table Footer - Simple count */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-600">
          Showing <span className="font-medium">{transfers.length}</span> recent transfers
        </p>
      </div>
    </div>
  );
};

export default TransferTable;