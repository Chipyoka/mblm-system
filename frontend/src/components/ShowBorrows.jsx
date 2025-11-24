import { useState, useEffect } from "react";
import BookCard from "./BookCard";

const ShowBorrows = () => {
  const [books, setBooks] = useState([]);
  const [reservedBooks, setReservedBooks] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);

  useEffect(() => {
    const sampleBooks = [
      { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", year: "1925", branch: "Downtown", status: "available" },
      { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", year: "1960", branch: "Uptown", status: "available" },
      { id: 3, title: "1984", author: "George Orwell", year: "1949", branch: "Midtown", status: "available" },
      { id: 4, title: "Pride and Prejudice", author: "Jane Austen", year: "1813", branch: "Eastside", status: "available" },
      { id: 5, title: "Moby Dick", author: "Herman Melville", year: "1851", branch: "Westside", status: "available" }
    ];

    setBooks(sampleBooks);
    
    // In a real app, this would come from API based on current user's reservations
    const userReservedBooks = [sampleBooks[0], sampleBooks[1]]; // User reserved first 2 books
    setReservedBooks(userReservedBooks);
    
    // In a real app, this would come from API based on current user's borrows
    const userBorrowedBooks = [sampleBooks[2], sampleBooks[3]]; // User borrowed next 2 books
    setBorrowedBooks(userBorrowedBooks);
  }, []);

  const handleUnreserve = (bookId) => {
    setReservedBooks(prev => prev.filter(book => book.id !== bookId));
  };

  const BooksGrid = ({ books, emptyMessage, isReserved = false, isBorrowed = false }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {books.map((book) => (
        <BookCard 
          key={book.id} 
          book={book} 
          isReserved={isReserved}
          isBorrowed={isBorrowed}
          onUnreserve={isReserved ? handleUnreserve : undefined}
        />
      ))}
    </div>
  );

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