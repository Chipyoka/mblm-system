import { Search } from "lucide-react";
import { useState } from "react";

import Modal from './modals/Modal';
import ScanTransfer from './modals/ScanTransfer';


const CheckTransfer = () => {
    const [message, setMessage] = useState("Search user by ID Number to see transfer record.");
    const [user, setUser] = useState([{id:1, name: "John Doe"}]); // Sample user data
    const [isFound, setIsFound] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleFind = () => {
        setIsFound(true);
    }
    return(
        <div className="bg-gray-100 border border-gray-200 rounded-sm p-4 flex flex-col justify-center items-center">
            <div className="px-6 w-full md:w-xl flex flex-col md:flex-row gap-3 items-center">
                <div className="w-full rounded-sm flex items-center border my-2 bg-white border-gray-300 py-3 px-4 focus-within:border-blue-400">
                    <Search className="w-5 h-5 text-gray-500 mr-3" />
                    <input
                    type="search"
                    placeholder="User ID Number"
                    className="outline-none w-full bg-transparent"
                    />
                </div>

                {/* Buttons */}
                <div className="flex gap-2 w-full md:w-auto">
                    <button
                    type="button"
                    onClick={() => handleFind()}
                    className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:bg-blue-500 transition-all duration-300 ease-in-out"
                    >
                    Find
                    </button>

                    {/* Show clear button only if query is not empty or filtered differs */}
                </div>
            </div>
            <div className="mt-6 bg-white border border-gray-200 rounded-sm p-6 w-full flex flex-col justify-center items-center">
               {!isFound && ( <p className="text-gray-400">{message}</p>)}
                {isFound && user && (<div className="mt-4 w-full md:w-lg flex flex-col gap-4 justify-center items-center">
                    <h4 className="text-lg font-medium mb-2">Transfer Records for {user[0]?.name ?? 'No name'}</h4>
                    {/* Transfer records details would go here */}
                    <div className="text-lg font-bold flex flex-wrap justify-center items-center gap-2">
                        {/* transfer status */}
                        <p>Pending</p> 

                        {/* book title */}
                        <p>Book title here</p>

                        {/* Requesting branch */}
                        <p>to Branch B</p>

                        {/* Date initiated (createdAt) */}
                        <p>on 2024-01-01</p>

                    </div>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"
                            >
                            + Scan Book
                        </button>
                </div>)}
            </div>
            <Modal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="Scan Book Transfer"
              size="xl"
            >
                <ScanTransfer />
            </Modal>
        </div>
)}

export default CheckTransfer;