import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import useAuthStore from "../stores/useAuthStore";
import BookCard from "./BookCard";

const ShowBorrows = () => {
  const [reservedBooks, setReservedBooks] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuthStore();

  useEffect(() => {
    fetchUserTransactions();
  }, []);

  const fetchUserTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/transactions/my-transactions`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to fetch transactions');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch transactions');
      }

      const transactions = result.data || [];
      processTransactions(transactions);

    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error(error.message || 'Failed to load your books');
    } finally {
      setLoading(false);
    }
  };

  const processTransactions = (transactions) => {
    const reserved = [];
    const borrowed = [];

    transactions.forEach(transaction => {
      // Create simple book object that matches BookCard expectations
      const bookData = {
        id: transaction.book_id,
        title: transaction.transaction_book?.title,
        author: transaction.transaction_book?.author,
        publication_year: transaction.transaction_book?.publication_year,
        book_branch: transaction.transaction_branch?.name,
        status: "available" // Default status for BookCard
      };

      // Categorize based on transaction type and status
      if (transaction.type === 'reservation' && transaction.status !== 'cancelled') {
        reserved.push(bookData);
      } else if (transaction.type === 'borrow' && transaction.status === 'active') {
        borrowed.push(bookData);
      }
    });

    setReservedBooks(reserved);
    setBorrowedBooks(borrowed);
  };

  const handleUnreserve = async (bookId) => {
    try {
      // Since no unreserve endpoint exists, show info message
      toast.info('Please contact library staff to cancel your reservation');
      
      // Optional: Remove from UI temporarily (user can refresh to see actual state)
      // setReservedBooks(prev => prev.filter(book => book.id !== bookId));

    } catch (error) {
      console.error('Error unreserving book:', error);
      toast.error('Failed to cancel reservation');
    }
  };

  const BooksGrid = ({ books, emptyMessage, isReserved = false, isBorrowed = false }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {books.map((book) => (
        <BookCard 
          key={book.id} 
          book={book} 
          isReserved={isReserved}
          isBorrowed={isBorrowed}
          onUnreserve={isReserved ? () => handleUnreserve(book.id) : undefined}
        />
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="text-gray-600">
        <div className="flex justify-center items-center py-12">
          <p className="text-sm text-gray-500">Loading your books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="text-gray-600">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">Borrowed and Reserved books</h2>
        </div>
      </div>

      {/* Reserved books */}
      <div className="mt-8 md:mt-6">
        <p className="text-sm my-6">
          <span className="font-bold text-lg">Reserved books</span> <br />
          should be picked up within 2 days. Go at the library branch to collect them.
        </p>
        
        {reservedBooks.length > 0 ? (
          <BooksGrid 
            books={reservedBooks} 
            emptyMessage="No reserved books found."
            isReserved={true}
          />
        ) : (
          <p className="text-sm text-gray-500">No reserved books found.</p>
        )}
      </div>

      {/* Borrowed books */}
      <div className="mt-8 md:mt-10 border-t border-gray-300">
        <p className="text-sm my-6">
          <span className="font-bold text-lg">Borrowed books</span> <br />
          should be returned by the due date. Please return them to the library branch on time.
        </p>
        
        {borrowedBooks.length > 0 ? (
          <BooksGrid 
            books={borrowedBooks} 
            emptyMessage="No borrowed books found."
            isBorrowed={true}
          />
        ) : (
          <p className="text-sm text-gray-500">No borrowed books found.</p>
        )}
      </div>
    </div>
  );
};

export default ShowBorrows;