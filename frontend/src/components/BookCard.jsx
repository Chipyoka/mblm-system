import { useState } from "react";
import { toast } from "react-toastify";
import useAuthStore from "../stores/useAuthStore";

const BookCard = ({ book, isReserved = false, isBorrowed = false, onUnreserve, isStaff = false }) => {
  const [loading, setLoading] = useState(false);
  const { token, user } = useAuthStore();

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
          pickup_branch_id: book.book_branch.id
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
    if (isReserved) return "Unreserve";
    if (loading) return "Processing...";
    return "Reserve";
  };

  const isButtonDisabled = isBorrowed || book.stock === 0 || loading;

  const getStatusText = () => {
    if (isBorrowed) return "borrowed";
    if (isReserved) return "reserved";
    return book.stock > 0 ? "available" : "out of stock";
  };

  const getStatusColor = (status) => {
    if (status === "available") return "text-green-400";
    if (status === "borrowed" || status === "reserved") return "text-blue-400";
    return "text-red-400";
  };

  // If this card was reserved and now it's unreserved, don't render it (for ShowBorrows)
  if (isReserved && onUnreserve) {
    // This handles the case where parent expects the card to disappear after unreserve
    // The actual removal will be handled by the parent's onUnreserve callback
  }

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
         

          {isReserved ? (
             <p className="text-sm text-blue-400 capitalize">
              { book?.transaction_branch?.name ?? "-"}
            </p>
          ) : (
             <p className="text-sm text-blue-400 capitalize">
              {book?.book_branch?.name ?? "No Branch"}
            </p>
          )}
          <p className="text-xs uppercase font-medium">
            <span className={getStatusColor(getStatusText())}>
              {getStatusText()}
            </span>
          </p>
        </div>
      </div>
      
      {!isStaff && !isBorrowed && (
        <div className="border-t border-gray-200 p-2 space-y-1">
          <button
            onClick={handleButtonClick}
            disabled={isButtonDisabled}
            className={`rounded-sm w-full bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 transition-all duration-300 ease-in-out ${
              isButtonDisabled 
                ? "bg-gray-300 hover:bg-gray-300 cursor-not-allowed" 
                : ""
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