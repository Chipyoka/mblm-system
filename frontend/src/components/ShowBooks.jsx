import { useState, useEffect } from "react";
import { Search, X as CloseIcon } from "lucide-react";
import { toast } from "react-toastify";
import BooksTable from "./BooksTable";
import Modal from './modals/Modal';
import AddBook from './modals/AddBook';
import useAuthStore from "../stores/useAuthStore";

const ShowBooks = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { token } = useAuthStore();

  // Fetch all books on component mount
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async (searchQuery = "") => {
    setLoading(true);
    try {
      const url = searchQuery 
        ? `${import.meta.env.VITE_BACKEND_URL}/api/books/search?q=${encodeURIComponent(searchQuery)}`
        : `${import.meta.env.VITE_BACKEND_URL}/api/books?page=1&limit=100`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to fetch books');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch books');
      }

      const booksData = result.data || [];
      setBooks(booksData);
      setFilteredBooks(booksData);

    } catch (error) {
      console.error('Error fetching books:', error);
      toast.error(error.message || 'Failed to load books');
      setBooks([]);
      setFilteredBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      // If empty query, fetch all books
      fetchBooks();
      return;
    }

    setSearchLoading(true);
    await fetchBooks(query);
    setSearchLoading(false);
  };

  const handleClear = () => {
    setQuery("");
    fetchBooks(); // Fetch all books again
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleBookAdded = () => {
    setIsModalOpen(false);
    fetchBooks(); // Refresh the book list after adding a new book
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
          <AddBook onBookAdded={handleBookAdded} />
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
              disabled={searchLoading}
              className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:bg-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all duration-300 ease-in-out"
            >
              {searchLoading ? 'Searching...' : 'Search'}
            </button>

            {/* Show clear button only if query is not empty */}
            {query && (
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
          <div className="flex justify-center items-center py-12">
            <p className="text-sm text-gray-500">Loading books...</p>
          </div>
        ) : searchLoading ? (
          <div className="flex justify-center items-center py-12">
            <p className="text-sm text-gray-500">Searching books...</p>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="w-full">
            <BooksTable />
          </div>
        ) : (
          <div className="flex justify-center items-center py-12">
            <p className="text-sm text-gray-500">
              {query ? 'No books found matching your search.' : 'No books available.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShowBooks;