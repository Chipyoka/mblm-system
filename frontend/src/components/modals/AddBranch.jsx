const AddBranch = () => {
    return (
        <>
            <form >
                <div>
                    <label htmlFor="title">Branch Name</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                    <input 
                        type="text" 
                        placeholder="Main branch"
                        className="outline-none w-full bg-transparent" 
                    />
                    </div>
                </div>

        

                <div className="flex justify-between my-4">

                    <div>

                        <label htmlFor="author">Town / City</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            placeholder="Ndola"
                            className="outline-none w-full bg-transparent" 
                        />
                        </div>
                    </div>
                    <div>

                        <label htmlFor="author">Province</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            placeholder="Copperbelt"
                            className="outline-none w-full bg-transparent" 
                        />
                        </div>
                    </div>
                </div>



              <div className="flex justify-end">
                  <button 
                    
                    type="button" 
                    className="rounded-sm cursor-pointer w-full md:w-fit px-6 bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 transition-all duration-300 ease-in-out"
                >
                    Save Branch
                </button>
              </div>


                
            </form>
        </>
    )
}

export default AddBranch;