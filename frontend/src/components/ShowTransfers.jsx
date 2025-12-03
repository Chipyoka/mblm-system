import CheckTransfer from "./CheckTransfer";
import TransferTable from "./TransactionsTable";




const ShowTransfers = () => {
    return(
        <>
        <div className="text-gray-500">
             <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="w-full md:max-w-xl">
                    <h4 className="text-lg font-bold mb-2">Branch Transfers</h4>
                </div> 
            </div>
            {/* <CheckTransfer/> */}

            {/* Past top 10 transfer records */}
            <div className="mt-12">
                <TransferTable />

            </div>
        </div>
        </>
    )
}
export default ShowTransfers;