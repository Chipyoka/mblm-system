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
      console.log ("My transactions: ", transactions);
      processTransactions(transactions);

    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error(error.message || 'Failed to load your books');
    } finally {
      setLoading(false);
    }
  };

const processTransactions = (data) => {
  // Extract arrays from the response
  const allTransactions = data.transactions || [];
  const standaloneReservations = data.reservations || [];
  const standaloneBorrowings = data.borrowings || [];
  
  console.log("Raw data received:", data);
  
  const reserved = [];
  const borrowed = [];

  // Process transactions that have reservations or borrowings
  allTransactions.forEach(transaction => {
    // Create base book data
    const bookData = {
      id: transaction.book_id,
      title: transaction.transaction_book?.title || 'Unknown Title',
      author: transaction.transaction_book?.author || 'Unknown Author',
      publication_year: transaction.transaction_book?.publication_year,
      book_branch: transaction.transaction_branch?.name || 'Unknown Branch',
      transaction_id: transaction.id,
      transaction_status: transaction.status,
      transaction_type: transaction.type,
      // Store the complete nested objects
      borrowing_data: transaction.transaction_borrowing,
      reservation_data: transaction.transaction_reservation,
      // Original transaction data
      original_transaction: transaction,
      // Add record_type for easier identification
      record_type: transaction.record_type || 'transaction'
    };

    // Check if this is a reservation (has transaction_reservation object OR is_reservation flag)
    if (transaction.transaction_reservation || transaction.is_reservation) {
      // Show active reservations (pending, active, ready)
      const reservationStatus = transaction.transaction_reservation?.status;
      if (reservationStatus === 'pending' || 
          reservationStatus === 'active' || 
          reservationStatus === 'ready') {
        reserved.push(bookData);
      }
    }
    
    // Check if this is a borrowing (has transaction_borrowing object OR is_borrowing flag)
    if (transaction.transaction_borrowing || transaction.is_borrowing) {
      // Include ALL borrowing transactions
      borrowed.push(bookData);
    }
  });

  // Process standalone reservations
  standaloneReservations.forEach(reservation => {
    // Check if this reservation already exists in our processed list
    const alreadyProcessed = reserved.some(r => 
      r.reservation_data?.id === reservation.id || 
      r.transaction_id === reservation.transaction_id
    );

    if (!alreadyProcessed) {
      const bookData = {
        id: reservation.book_id,
        title: reservation.book?.title || 'Unknown Title',
        author: reservation.book?.author || 'Unknown Author',
        publication_year: reservation.book?.publication_year,
        book_branch: reservation.branch?.name || reservation.transaction?.transaction_branch?.name || 'Unknown Branch',
        transaction_id: reservation.transaction_id,
        reservation_data: {
          ...reservation,
          status: reservation.status // Use the reservation status directly
        },
        record_type: 'standalone_reservation',
        // Add reservation-specific fields
        reservation_status: reservation.status,
        reservation_expires: reservation.reservation_expires,
        is_ready: reservation.is_ready
      };

      // Show active reservations only
      if (reservation.status === 'pending' || 
          reservation.status === 'active' || 
          reservation.status === 'ready') {
        reserved.push(bookData);
      }
    }
  });

  // Process standalone borrowings
  standaloneBorrowings.forEach(borrowing => {
    // Check if this borrowing already exists in our processed list
    const alreadyProcessed = borrowed.some(b => 
      b.borrowing_data?.id === borrowing.id || 
      b.transaction_id === borrowing.transaction_id
    );

    if (!alreadyProcessed) {
      const bookData = {
        id: borrowing.transaction?.transaction_book?.id || borrowing.book_id,
        title: borrowing.transaction?.transaction_book?.title || borrowing.book?.title || 'Unknown Title',
        author: borrowing.transaction?.transaction_book?.author || borrowing.book?.author || 'Unknown Author',
        publication_year: borrowing.transaction?.transaction_book?.publication_year || borrowing.book?.publication_year,
        book_branch: borrowing.transaction?.transaction_branch?.name || borrowing.branch?.name || 'Unknown Branch',
        transaction_id: borrowing.transaction_id,
        borrowing_data: borrowing,
        transaction_status: borrowing.transaction?.status || (borrowing.returned_date ? 'returned' : 'active'),
        record_type: 'standalone_borrowing',
        // Add borrowing-specific fields
        due_date: borrowing.due_date,
        returned_date: borrowing.returned_date,
        borrowed_date: borrowing.borrowed_date,
        late_fee: borrowing.late_fee
      };

      // Include ALL borrowing transactions
      borrowed.push(bookData);
    }
  });

  // Sort borrowed books to show active/overdue first
  const sortedBorrowed = [...borrowed].sort((a, b) => {
    // First, sort by status: active > returned > completed > others
    const statusOrder = { 'active': 1, 'returned': 2, 'completed': 3 };
    const statusA = statusOrder[a.transaction_status] || 4;
    const statusB = statusOrder[b.transaction_status] || 4;
    
    if (statusA !== statusB) return statusA - statusB;
    
    // Then by due date (closest due date first for active borrows)
    if (a.transaction_status === 'active' && b.transaction_status === 'active') {
      const dueA = new Date(a.borrowing_data?.due_date || a.due_date || 0);
      const dueB = new Date(b.borrowing_data?.due_date || b.due_date || 0);
      return dueA - dueB;
    }
    
    // Finally by creation date (newest first)
    const dateA = a.original_transaction?.created_at || a.borrowing_data?.created_at || 0;
    const dateB = b.original_transaction?.created_at || b.borrowing_data?.created_at || 0;
    return new Date(dateB) - new Date(dateA);
  });

  // Sort reservations: pending/active first, then by reservation expiry
  const sortedReserved = [...reserved].sort((a, b) => {
    // Sort by reservation status priority
    const statusOrder = { 'pending': 1, 'ready': 2, 'active': 3 };
    const statusA = statusOrder[a.reservation_data?.status || a.reservation_status] || 4;
    const statusB = statusOrder[b.reservation_data?.status || b.reservation_status] || 4;
    
    if (statusA !== statusB) return statusA - statusB;
    
    // Then by reservation expiry date (closest expiry first)
    const expiryA = new Date(a.reservation_data?.reservation_expires || a.reservation_expires || 0);
    const expiryB = new Date(b.reservation_data?.reservation_expires || b.reservation_expires || 0);
    return expiryA - expiryB;
  });

  console.log("Sorted Reserved books:", sortedReserved);
  console.log("Sorted Borrowed books:", sortedBorrowed);
  
  setReservedBooks(sortedReserved);
  setBorrowedBooks(sortedBorrowed);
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