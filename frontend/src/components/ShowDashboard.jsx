import { useState, useEffect } from "react";
import { Search, X as CloseIcon } from "lucide-react";
import BookCard from "./BookCard";
import Chart from "./Chart";

import Modal from './modals/Modal';
import ScanBook from './Modals/ScanBook';

const ShowDashboard = ({isAdmin}) => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);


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
         <div className="w-full md:max-w-xl">
            <h4 className="text-lg font-bold mb-2">Dashboard</h4>
        </div>

        <div className="w-full flex flex-col md:flex-row justify-end gap-2 items-center">

            <button
              type="button"
               onClick={() => setIsModalOpen(true)}
              className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"
            >
              + Scan Book
            </button>

            { isAdmin && (
                       <button
              type="button"
              
              className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"
            >
              + Generate Report
            </button>
            )}
         
        </div>

            <Modal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="Scan Book"
              size="xl"
            >
                <ScanBook />

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"

                  >
                    Confirm
                  </button>
                </div>
            </Modal>
      </div>

      <div className="mt-8 md:mt-12">

            {/* row */}
            <div className="flex flex-col-reverse md:flex-row-reverse gap-6 justify-between items-center">
                <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default">
                    <div>
                        <p className="text-sm text-gray-400">System User</p>
                    </div>
                    <div>
                        < h1 className="text-7xl my-8 font-bold">124</ h1>
                    </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default">
                      <div>
                        <p className="text-sm text-gray-400">Books Available</p>
                    </div>
                    <div>
                        < h1 className="text-7xl my-8 font-bold">124</h1>
                    </div>
                </div>
                <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default">
                      <div>
                        <p className="text-sm text-gray-400">Book Transfers</p>
                    </div>
                    <div>
                        < h1 className="text-7xl my-8 font-bold">124</h1>
                    </div>
                </div>

                   <div className="bg-amber-50 border border-amber-200 hover:border-amber-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default">
                    <div>
                        <p className="text-sm text-gray-400">Book Returns Due</p>
                    </div>
                    <div>
                        < h1 className="text-7xl text-amber-500 my-8 font-bold">124</ h1>
                    </div>
                </div>
            </div>

            {/* row */}
            <div className="flex gap-6 justify-start items-center my-8">
               
             
                <div className="bg-gray-50 border border-gray-200 
                hover:border-gray-300 w-full px-6 py-4 rounded-sm transition-all 
                duration-300 ease-in-out cursor-default
                flex justify-between items-center">
                  <Chart />
                  
                </div>

            </div>
      </div>
    </div>
  );
};

export default ShowDashboard;