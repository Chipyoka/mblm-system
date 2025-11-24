import { useState } from "react";
import { toast } from "react-toastify";

const BookCard = ({ book, isReserved = false, isBorrowed = false, onUnreserve, isStaff=false }) => {
  const [isCurrentlyReserved, setIsCurrentlyReserved] = useState(isReserved);

  const handleUnreserve = () => {
    setIsCurrentlyReserved(false);
    toast.success("Book unreserved.");
    
    // Notify parent component to remove this book from reserved list
    if (onUnreserve) {
      onUnreserve(book.id);
    }
  };

  const handleReserve = () => {
    toast.success("Book reserved. Please pick it up at the library branch.");
    setIsCurrentlyReserved(true);
  };

  const getStatusColor = (status) => {
    return status === "available" ? "text-green-400" : "text-red-400";
  };

  // If this card was reserved and now it's unreserved, don't render it
  if (isReserved && !isCurrentlyReserved) {
    return null;
  }

  const handleButtonClick = () => {
    if (isCurrentlyReserved) {
      handleUnreserve();
    } else {
      handleReserve();
    }
  };

  const getButtonText = () => {
    if (isBorrowed) return "Borrowed";
    if (isCurrentlyReserved) return "Unreserve";
    return "Borrow";
  };

  const isButtonDisabled = isBorrowed || book.status !== "available";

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
          Year: <span className="font-semibold">{book?.year ?? "No Year"}</span>
        </p>
        
        <div className="flex justify-between items-center mt-3">
          <p className="text-sm text-blue-400">{book?.branch ?? "No Branch"}</p>
          <p className="text-xs uppercase font-medium">
            <span className={getStatusColor(book.status)}>
              {book?.status}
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