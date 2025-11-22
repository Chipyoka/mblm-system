import { Search } from 'lucide-react';
import BookCard from './BookCard';
const ShowHome = () => {
    return(
        <div className="text-gray-600">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-bold mb-2">Discover books</h2>
                    <p className="text-sm">Browse books from different library branches</p>
                </div>
                <div className=" px-6 w-full md:w-xl flex flex-col md:flex-row gap-3 items-center">
                    <div className="w-full rounded-sm flex items-center border my-2 bg-white border-gray-300 py-3 px-4 focus-within:border-blue-400">
                        <Search className="w-5 h-5 text-gray-500 mr-3"/>
                        <input 
                            type="search" 
                            placeholder="Book title, author"
                            className="outline-none w-full bg-transparent" 
                        />
                    </div>

                      <button 
                        onClick={() => navigate('/staff/dashboard')}
                        type="button" 
                        className="rounded-sm cursor-pointer w-full md:w-1/4 bg-blue-400 text-white py-3 hover:bg-blue-500 transition-all duration-300 ease-in-out"
                    >
                        Search
                    </button>
                </div>
            </div>

            <div className="mt-8 md:mt-12">
                {/* <h3 className="text-lg font-bold mb-4">Recommended Books</h3> */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {/* Example BookCard usage */}
                    <BookCard book={{title: "The Great Gatsby", author: "F. Scott Fitzgerald", year: "1925", branch: "Downtown", status: "available"}}/>
                    <BookCard book={{title: "To Kill a Mockingbird", author: "Harper Lee", year: "1960", branch: "Uptown",  status: "borrowed"}}/>
                    <BookCard book={{title: "1984", author: "George Orwell", year: "1949", branch: "Midtown",  status: "borrowed"}}/>
                    <BookCard book={{title: "Pride and Prejudice", author: "Jane Austen", year: "1813", branch: "Eastside",  status: "available"}}/>
                    {/* Add more BookCards as needed */}
                </div>
            </div>
        </div>
    )
}

export default ShowHome;