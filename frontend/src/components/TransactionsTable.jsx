import { useState, useEffect } from "react";
import { ArrowUp, ArrowDown, Calendar, ChevronDown, Filter } from "lucide-react";
import { toast } from "react-toastify";
import useAuthStore from "../stores/useAuthStore";

const TransactionsTable = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [viewType, setViewType] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const { token, user } = useAuthStore();

  useEffect(() => {
    fetchTransactions();
  }, [viewType, currentPage, statusFilter]);

  const getEndpoints = () => {
    if (viewType === "all") {
      return [
        "transactions/branch-transactions",
        "transactions/branch-borrows", 
        "transactions/branch-reservations",
        "transfers/branch-transfers"
      ];
    }
    
    switch (viewType) {
      case "borrow":
        return ["transactions/branch-borrows"];
      case "reservation":
        return ["transactions/branch-reservations"];
      case "transfer":
        return ["transfers/branch-transfers"];
      case "transaction":
        return ["transactions/branch-transactions"];
      default:
        return ["transactions/branch-transactions"];
    }
  };

  const buildQueryParams = () => {
    const params = new URLSearchParams({
      page: currentPage.toString(),
      limit: '10'
    });

    // Add status filter if not "all"
    if (statusFilter !== "all") {
      params.append('status', statusFilter);
    }

    return params;
  };

  const fetchFromEndpoint = async (endpoint) => {
    const params = buildQueryParams();
    
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/api/${endpoint}?${params}`, 
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || result.message || `Failed to fetch from ${endpoint}`);
    }

    return result.data || [];
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const endpoints = getEndpoints();
      let allTransactions = [];

      if (viewType === "all") {
        // Fetch from all endpoints concurrently
        const promises = endpoints.map(endpoint => fetchFromEndpoint(endpoint));
        const results = await Promise.allSettled(promises);
        
        // Combine all successful results
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            const endpointType = getTypeFromEndpoint(endpoints[index]);
            const transformed = transformTransactions(result.value, endpointType);
            allTransactions = [...allTransactions, ...transformed];
          } else {
            console.warn(`Failed to fetch from ${endpoints[index]}:`, result.reason);
          }
        });

        // Sort by date descending (most recent first)
        allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Apply pagination
        const startIndex = (currentPage - 1) * 10;
        const endIndex = startIndex + 10;
        const paginatedTransactions = allTransactions.slice(startIndex, endIndex);
        
        setTransactions(paginatedTransactions);
        setFilteredTransactions(paginatedTransactions);
        setTotalPages(Math.ceil(allTransactions.length / 10));
        setTotalItems(allTransactions.length);
      } else {
        // Single endpoint fetch
        const data = await fetchFromEndpoint(endpoints[0]);
        const transformed = transformTransactions(data, viewType);
        
        setTransactions(transformed);
        setFilteredTransactions(transformed);
        
        // For single endpoints, use API pagination if available, otherwise client-side
        if (data.pagination) {
          setTotalPages(data.pagination.total || 1);
          setTotalItems(data.pagination.totalTransactions || transformed.length);
        } else {
          setTotalPages(1);
          setTotalItems(transformed.length);
        }
      }

    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error(error.message || 'Failed to load transactions');
      setTransactions([]);
      setFilteredTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const getTypeFromEndpoint = (endpoint) => {
    if (endpoint.includes('branch-borrows')) return 'borrow';
    if (endpoint.includes('branch-reservations')) return 'reservation';
    if (endpoint.includes('branch-transfers')) return 'transfer';
    return 'transaction';
  };

  const transformTransactions = (transactionsData, currentViewType) => {
    return transactionsData.map((item, index) => {
      // Handle different response structures based on endpoint
      switch (currentViewType) {
        case "reservation":
          return transformReservation(item, index);
        case "borrow":
          return transformBorrow(item, index);
        case "transfer":
          return transformTransfer(item, index);
        case "transaction":
          return transformGeneralTransaction(item, index);
        default:
          return transformGeneralTransaction(item, index);
      }
    });
  };

  const transformReservation = (reservation, index) => {
    return {
      id: `reservation-${reservation.id}`,
      sn: ((currentPage - 1) * 10) + index + 1,
      bookTitle: reservation.reservation_book?.title || "Unknown Book",
      userName: reservation.reservation_user?.full_name || "Unknown User",
      userEmail: reservation.reservation_user?.email,
      type: "in", // Reservations are always incoming for pickup
      toBranch: reservation.reservation_pickup_branch?.name || "Unknown Branch",
      date: reservation.created_at,
      status: reservation.status,
      transactionType: "reservation",
      displayType: "reservation",
      reservationExpires: reservation.reservation_expires,
      isReady: reservation.is_ready
    };
  };

  const transformBorrow = (borrow, index) => {
    // Handle both possible field structures for borrows
    const bookTitle = borrow.borrow_book?.title || borrow.transaction_book?.title || "Unknown Book";
    const userName = borrow.borrow_user?.full_name || borrow.transaction_user?.full_name || "Unknown User";
    const userEmail = borrow.borrow_user?.email || borrow.transaction_user?.email;
    const branchName = borrow.borrow_branch?.name || borrow.transaction_branch?.name || "Unknown Branch";

    return {
      id: `borrow-${borrow.id}`,
      sn: ((currentPage - 1) * 10) + index + 1,
      bookTitle: bookTitle,
      userName: userName,
      userEmail: userEmail,
      type: "out", // Borrows are always outgoing
      toBranch: branchName,
      date: borrow.created_at,
      status: borrow.status,
      transactionType: "borrow",
      displayType: "borrow",
      dueDate: borrow.due_date
    };
  };

  const transformTransfer = (transfer, index) => {
    const isIncoming = transfer.to_branch_id === user?.branch_id;
    
    return {
      id: `transfer-${transfer.id}`,
      sn: ((currentPage - 1) * 10) + index + 1,
      bookTitle: transfer.transfer_book?.title || "Unknown Book",
      userName: transfer.transfer_user?.full_name || "Unknown User",
      userEmail: transfer.transfer_user?.email,
      type: isIncoming ? "in" : "out",
      toBranch: transfer.to_branch?.name || "Unknown Branch",
      date: transfer.created_at,
      status: transfer.status,
      transactionType: "transfer",
      displayType: "transfer"
    };
  };

  const transformGeneralTransaction = (transaction, index) => {
    // Default values for general transactions endpoint
    let type = "in";
    let status = transaction.status || "pending";
    let toBranch = transaction.transaction_branch?.name || "Unknown Branch";
    let displayType = transaction.type;

    // Determine transaction type and direction
    if (transaction.type === "borrow") {
      type = "out";
    } 
    else if (transaction.type === "reservation") {
      type = "in";
    }
    else if (transaction.type === "transfer") {
      if (transaction.transaction_transfer) {
        type = transaction.transaction_transfer.to_branch_id === transaction.branch_id ? "in" : "out";
      }
    }
    else if (transaction.type === "return") {
      type = "in";
    }

    return {
      id: `transaction-${transaction.id}`,
      sn: ((currentPage - 1) * 10) + index + 1,
      bookTitle: transaction.transaction_book?.title || "Unknown Book",
      userName: transaction.transaction_user?.full_name || "Unknown User",
      userEmail: transaction.transaction_user?.email,
      type: type,
      toBranch: toBranch,
      date: transaction.created_at,
      status: status,
      transactionType: transaction.type || "transaction",
      displayType: displayType,
      dueDate: transaction.transaction_borrowing?.due_date,
      reservationExpires: transaction.transaction_reservation?.reservation_expires,
      isReady: transaction.transaction_reservation?.is_ready,
      qrScanned: transaction.qr_scanned
    };
  };

  const handleViewTypeChange = (newViewType) => {
    setViewType(newViewType);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (newStatus) => {
    setStatusFilter(newStatus);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const getTypeIcon = (type) => {
    if (type === "in") return <ArrowDown className="w-4 h-4 text-green-500" />;
    if (type === "out") return <ArrowUp className="w-4 h-4 text-blue-500" />;
    return null;
  };

  const getTypeText = (type, displayType) => {
    if (displayType === "reservation") {
      return "Reservation";
    }
    if (displayType === "borrow") {
      return type === "out" ? "Borrowed" : "Returned";
    }
    if (displayType === "transfer") {
      return type === "in" ? "Transfer In" : "Transfer Out";
    }
    if (displayType === "return") {
      return "Returned";
    }
    return type === "in" ? "Incoming" : "Outgoing";
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      // Borrow statuses
      "active": { color: "bg-blue-100 text-blue-800", text: "Active" },
      "completed": { color: "bg-green-100 text-green-800", text: "Completed" },
      "cancelled": { color: "bg-gray-100 text-gray-800", text: "Cancelled" },
      "overdue": { color: "bg-red-100 text-red-800", text: "Overdue" },
      
      // Reservation statuses
      "pending": { color: "bg-yellow-100 text-yellow-800", text: "Pending" },
      "ready": { color: "bg-green-100 text-green-800", text: "Ready" },
    };
    
    const config = statusConfig[status] || { color: "bg-gray-100 text-gray-800", text: status };
    
    return (
      <span className={`px-2 py-1 rounded-sm text-xs font-medium ${config.color}`}>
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

  const generatePagination = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  const getViewTypeDisplayName = (type) => {
    const viewTypes = {
      all: "All Transactions",
      transaction: "Transactions",
      transfer: "Transfers",
      borrow: "Borrows",
      reservation: "Reservations",
    };
    return viewTypes[type] || type;
  };

  const getStatusDisplayName = (status) => {
    const statusTypes = {
      all: "All Statuses",
      pending: "Pending",
      active: "Active",
      completed: "Completed",
      cancelled: "Cancelled",
      overdue: "Overdue"
    };
    return statusTypes[status] || status;
  };

  const clearFilters = () => {
    setViewType("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  return (
    <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
      {/* Table Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Branch Transactions</h3>
              <p className="text-sm text-gray-600 mt-1">
                Manage all transactions for your branch
              </p>
            </div>
            
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-3 py-2 rounded-sm border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
              >
                <Filter className="w-4 h-4" />
                Filters
                {(viewType !== "all" || statusFilter !== "all") && (
                  <span className="bg-blue-100 text-blue-800 text-xs px-1 rounded">Active</span>
                )}
              </button>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-sm border">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transaction Type
                </label>
                <select
                  value={viewType}
                  onChange={(e) => handleViewTypeChange(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-sm py-2 px-3 text-sm focus:outline-none focus:border-blue-400 transition-colors duration-200"
                >
                  <option value="all">All Types</option>
                  <option value="transaction">Transactions</option>
                  <option value="borrow">Borrows</option>
                  <option value="reservation">Reservations</option>
                  <option value="transfer">Transfers</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => handleStatusFilterChange(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-sm py-2 px-3 text-sm focus:outline-none focus:border-blue-400 transition-colors duration-200"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-sm hover:bg-gray-300 transition-colors duration-200"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>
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
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Book Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Branch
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
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center">
                  <p className="text-sm text-gray-500">Loading transactions...</p>
                </td>
              </tr>
            ) : filteredTransactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {transaction.sn}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div>
                    <div className="font-medium">{transaction.userName}</div>
                    <div className="text-gray-500 text-xs">{transaction.userEmail}</div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                  <div className="truncate" title={transaction.bookTitle}>
                    {transaction.bookTitle}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(transaction.type)}
                    <span className="text-sm text-gray-700">
                      {getTypeText(transaction.type, transaction.displayType)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {transaction.toBranch}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(transaction.date)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(transaction.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && filteredTransactions.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-sm">
            {viewType === "all" && statusFilter === "all" 
              ? "No transaction records found" 
              : `No ${getViewTypeDisplayName(viewType).toLowerCase()} with ${getStatusDisplayName(statusFilter).toLowerCase()} status found`
            }
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium">{(currentPage - 1) * 10 + 1}</span> to{" "}
              <span className="font-medium">{(currentPage - 1) * 10 + filteredTransactions.length}</span> of{" "}
              <span className="font-medium">{totalItems}</span> transactions
            </p>
            
            <div className="flex gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-sm text-sm bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>
              
              {generatePagination().map(page => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1 rounded-sm text-sm border transition-colors duration-200 ${
                    currentPage === page
                      ? "bg-blue-400 text-white border-blue-400"
                      : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-sm text-sm bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {totalPages <= 1 && filteredTransactions.length > 0 && (
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600">
            Showing <span className="font-medium">{filteredTransactions.length}</span> transactions
            {viewType !== "all" && ` (${getViewTypeDisplayName(viewType)})`}
            {statusFilter !== "all" && ` - ${getStatusDisplayName(statusFilter)}`}
          </p>
        </div>
      )}
    </div>
  );
};

export default TransactionsTable;