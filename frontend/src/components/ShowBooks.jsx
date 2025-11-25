import { useState, useEffect } from "react";
import { Search, X as CloseIcon } from "lucide-react";
import BookCard from "./BookCard";
import BooksTable from "./BooksTable";

import Modal from './modals/Modal';
import AddBook from './modals/AddBook';

const ShowBooks = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

   const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const sampleBooks = [
      { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", year: "1925", branch: "Downtown", status: "available" },
      { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", year: "1960", branch: "Uptown", status: "borrowed" },
      { id: 3, title: "1984", author: "George Orwell", year: "1949", branch: "Midtown", status: "borrowed" },
      { id: 4, title: "Pride and Prejudice", author: "Jane Austen", year: "1813", branch: "Eastside", status: "available" },
      { id: 5, title: "Moby Dick", author: "Herman Melville", year: "1851", branch: "Westside", status: "available" }
    ];

    setBooks(sampleBooks);
    setFilteredBooks(sampleBooks);
  }, []);

  const handleSearch = () => {
    if (!query.trim()) return;

    setLoading(true);

    setTimeout(() => {
      const lowerQuery = query.toLowerCase().trim();
      const results = books.filter(
        (book) =>
          book.title.toLowerCase().includes(lowerQuery) ||
          book.author.toLowerCase().includes(lowerQuery)
      );

      setFilteredBooks(results);
      setLoading(false);
    }, 200);
  };

  const handleClear = () => {
    setQuery("");
    setFilteredBooks(books);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="text-gray-600">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="w-full md:w-1/4">
              <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:bg-blue-500 transition-all duration-300 ease-in-out"
            >
              + Add New Book
            </button>
        </div>
          <Modal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="Add New Book"
              size="xl"
            >
                <AddBook />

          
            </Modal>
        <div className="px-6 w-full md:w-3/4 flex flex-col md:flex-row gap-3 items-center">
           

          <div className="w-full rounded-sm flex items-center border my-2 bg-white border-gray-300 py-3 px-4 focus-within:border-blue-400">
            <Search className="w-5 h-5 text-gray-500 mr-3" />
            <input
              type="search"
              placeholder="Book title, author"
              className="outline-none w-full bg-transparent"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={handleSearch}
              className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:bg-blue-500 transition-all duration-300 ease-in-out"
            >
              Search
            </button>

            {/* Show clear button only if query is not empty or filtered differs */}
            {(query || filteredBooks.length !== books.length) && (
              <button
                type="button"
                onClick={handleClear}
                className="rounded-sm cursor-pointer w-full md:w-auto bg-gray-300 text-gray-700 py-3 px-6 hover:bg-gray-400 transition-all duration-300 ease-in-out flex items-center gap-2 justify-center"
              >
                <CloseIcon size={16} />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 md:mt-12">
        {loading ? (
          <p className="text-sm text-gray-500">Searching...</p>
        ) : filteredBooks.length > 0 ? (
          <div className="w-full">
            {/* {filteredBooks.map((book) => (
              <BookCard 
                key={book.id} 
                book={book} 
                isReserved={false} 
                isBorrowed={false}
                isStaff={true}
              />
            ))} */}
            <BooksTable/>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No books found.</p>
        )}
      </div>

    </div>
  );
};

export default ShowBooks;