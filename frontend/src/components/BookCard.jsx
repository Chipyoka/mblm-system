import { useState } from "react";
import { toast } from "react-toastify";
import useAuthStore from "../stores/useAuthStore";

const BookCard = ({ book, isReserved = false, isBorrowed = false, onUnreserve, isStaff = false }) => {
  const [loading, setLoading] = useState(false);
  const { token, user } = useAuthStore();

  // Helper function to get branch name from different data structures
  const getBranchName = () => {
    // Try different possible locations for branch data
    
    // 1. For regular books: book.book_branch.name
    if (book?.book_branch?.name) {
      return book.book_branch.name;
    }
    
    // 2. For transactions: transaction_branch.name
    if (book?.transaction_branch?.name) {
      return book.transaction_branch.name;
    }
    
    // 3. For borrowed books: borrowing_data might have branch info
    if (book?.borrowing_data?.branch_name) {
      return book.borrowing_data.branch_name;
    }
    
    // 4. For reservations: reservation_data might have branch info
    if (book?.reservation_data?.branch?.name) {
      return book.reservation_data.branch.name;
    }
    
    // 5. If branch is a simple string (from your processor)
    if (typeof book?.book_branch === 'string') {
      return book.book_branch;
    }
    
    // 6. Check if book_branch is directly an object with name
    if (book?.book_branch && typeof book.book_branch === 'object' && book.book_branch.name) {
      return book.book_branch.name;
    }
    
    // 7. Check original_transaction for branch info
    if (book?.original_transaction?.transaction_branch?.name) {
      return book.original_transaction.transaction_branch.name;
    }
    
    return "No Branch";
  };

  const handleReserve = async () => {
    if (!user?.branch_id) {
      toast.error("Please set your preferred branch in your profile first");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/transactions/reserve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          book_id: book.id,
          pickup_branch_id: user.branch_id // Use user's branch or book's branch
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to reserve book');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to reserve book');
      }

      toast.success("Book reserved successfully! Please pick it up within 2 days.");

    } catch (error) {
      console.error('Error reserving book:', error);
      toast.error(error.message || 'Failed to reserve book');
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/transactions/borrow`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          book_id: book.id
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to borrow book');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to borrow book');
      }

      toast.success("Book borrowed successfully!");

    } catch (error) {
      console.error('Error borrowing book:', error);
      toast.error(error.message || 'Failed to borrow book');
    } finally {
      setLoading(false);
    }
  };

  const handleUnreserve = async () => {
    setLoading(true);
    try {
      // Since we don't have a direct unreserve endpoint, show info message
      toast.info("Please contact library staff to cancel your reservation");
      
      // Notify parent component to remove from UI (for ShowBorrows component)
      if (onUnreserve) {
        onUnreserve(book.id);
      }

    } catch (error) {
      console.error('Error unreserving book:', error);
      toast.error('Failed to unreserve book');
    } finally {
      setLoading(false);
    }
  };

  const handleButtonClick = () => {
    if (isReserved) {
      handleUnreserve();
    } else if (isBorrowed) {
      // Already borrowed, no action
      return;
    } else {
      handleReserve();
    }
  };

  const getButtonText = () => {
    if (isBorrowed) return "Borrowed";
    if (isReserved) return "Cancel Reservation";
    if (loading) return "Processing...";
    return "Reserve";
  };

  const isButtonDisabled = isBorrowed || book.stock === 0 || loading;

const getStatusText = () => {
  if (isBorrowed) {
    // For borrowed books, use transaction_status
    // Map backend statuses to user-friendly text
    const statusMap = {
      'active': 'Active',
      'returned': 'Returned',
      'completed': 'Returned',
      'overdue': 'Overdue',
      'cancelled': 'Cancelled'
    };
    
    const backendStatus = book?.transaction_status || 
                         book?.borrowing_data?.status || 
                         book?.original_transaction?.status;
    
    return statusMap[backendStatus?.toLowerCase()] || 
           backendStatus || 
           'Borrowed';
  }
  
  if (isReserved) {
    // For reserved books, use reservation_status
    // Map backend statuses to user-friendly text
    const statusMap = {
      'pending': 'Pending',
      'active': 'Active',
      'ready': 'Ready for Pickup',
      'picked': 'Picked Up',
      'cancelled': 'Cancelled',
      'expired': 'Expired',
      'completed': 'Completed'
    };
    
    const backendStatus = book?.reservation_status || 
                         book?.reservation_data?.status || 
                         book?.original_transaction?.transaction_reservation?.status;
    
    return statusMap[backendStatus?.toLowerCase()] || 
           backendStatus || 
           'Reserved';
  }
  
  // For regular books (not reserved or borrowed)
  return book.stock > 0 ? "available" : "out of stock";
};

  const getStatusColor = (status) => {
    if (status === "available") return "text-green-400";
    if (status === "Borrowed" || status === "Reserved") return "text-blue-400";
    if (status === "Returned" || status === "completed") return "text-gray-500";
    if (status === "Picked Up" || status === "Expired") return "text-amber-500";
    return "text-red-400";
  };

  const branchName = getBranchName();

  return (
    <div className="border border-gray-200 rounded-md overflow-hidden pb-2 hover:shadow-md transition-shadow duration-300 flex flex-col">
      <div className="bg-blue-50 text-blue-400">
        <h3 
          className="text-xl font-semibold p-4 w-full truncate" 
          title={book?.title ?? "Untitled"}
        >
          {book?.title ?? "Untitled"}
        </h3>
      </div>
      
      <div className="p-4 border-t border-gray-200 pt-2 space-y-1">
        <p className="text-sm text-gray-500">
          Author: <span className="font-semibold">{book?.author ?? "Unknown Author"}</span>
        </p>
        <p className="text-sm text-gray-500">
          Year: <span className="font-semibold">{book?.publication_year ?? "No Year"}</span>
        </p>
        
        <div className="flex justify-between items-center mt-3">
          <p className="text-sm text-blue-400 capitalize" title={branchName}>
            {branchName.length > 20 ? `${branchName.substring(0, 20)}...` : branchName}
          </p>
          <p className="text-xs uppercase font-medium">
            <span className={getStatusColor(getStatusText())}>
              {getStatusText()}
            </span>
          </p>
        </div>

        {/* Display additional info for reservations and borrows */}
        {(isReserved || isBorrowed) && (
          <div className="mt-2 pt-2 border-t border-gray-100 text-xs">
            {isReserved && book?.reservation_data?.reservation_expires && (
              <p className="text-amber-600">
                Pickup by: {new Date(book.reservation_data.reservation_expires).toLocaleDateString()}
              </p>
            )}
            {isBorrowed && book?.borrowing_data?.due_date && (
              <p className={new Date(book.borrowing_data.due_date) < new Date() ? "text-red-600" : "text-gray-600"}>
                Due: {new Date(book.borrowing_data.due_date).toLocaleDateString()}
                {new Date(book.borrowing_data.due_date) < new Date() && " (Overdue)"}
              </p>
            )}
          </div>
        )}
      </div>
      
      {!isStaff && !isBorrowed && (
        <div className="border-t border-gray-200 p-2 space-y-1 mt-auto">
          <button
            onClick={handleButtonClick}
            disabled={isButtonDisabled}
            className={`rounded-sm w-full py-2 transition-all duration-300 ease-in-out ${
              isReserved
                ? "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
                : isButtonDisabled 
                ? "bg-gray-300 text-gray-500 cursor-not-allowed" 
                : "bg-blue-400 text-white hover:bg-blue-500"
            }`}
          >
            {getButtonText()}
          </button>
        </div>
      )}
    </div>
  );
};

export default BookCard;