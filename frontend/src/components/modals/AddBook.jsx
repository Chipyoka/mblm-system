const AddBook = () => {
    return (
        <>
            <form >
                <div>
                    <label htmlFor="title">Title</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                    <input 
                        type="text" 
                        placeholder="Introduction to Computers"
                        className="outline-none w-full bg-transparent" 
                    />
                    </div>
                </div>

                <div>

                    <label htmlFor="author">Author</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                    <input 
                        type="text" 
                        placeholder="Jim Carey, Ben Flex"
                        className="outline-none w-full bg-transparent" 
                    />
                    </div>
                </div>

                <div className="flex justify-between my-4">

                    <div>

                        <label htmlFor="author">Year</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            placeholder="2011"
                            className="outline-none w-full bg-transparent" 
                        />
                        </div>
                    </div>
                    <div>

                        <label htmlFor="author">Edition (Optional)</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            placeholder="Second edition"
                            className="outline-none w-full bg-transparent" 
                        />
                        </div>
                    </div>
                </div>
                    <div>

                        <label htmlFor="author">In Stock</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="number" 
                            placeholder="20"
                            className="outline-none w-full bg-transparent" 
                        />
                        </div>
                    </div>



              <div className="flex justify-end">
                  <button 
                    
                    type="button" 
                    className="rounded-sm cursor-pointer w-full md:w-fit px-6 bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 transition-all duration-300 ease-in-out"
                >
                    Save Book
                </button>
              </div>


                
            </form>
        </>
    )
}

export default AddBook;