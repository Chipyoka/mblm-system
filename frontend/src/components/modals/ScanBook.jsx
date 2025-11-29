import { useState, useRef, useEffect } from 'react';
import { Search, ArrowLeft, Camera, CheckCircle, User, Book, Calendar } from "lucide-react";
import { Html5QrcodeScanner } from 'html5-qrcode';
import { toast } from 'react-toastify';
import useAuthStore from '../../stores/useAuthStore';

const ScanBook = () => {
    const [message, setMessage] = useState("Enter Transaction ID to find records.");
    const [transactions, setTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isFound, setIsFound] = useState(false);
    const [step, setStep] = useState(1);
    const [scannedBookId, setScannedBookId] = useState(null);
    const [scanStatus, setScanStatus] = useState('idle');
    const [loading, setLoading] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [processingAction, setProcessingAction] = useState(false);
    const scannerRef = useRef(null);
    const { token } = useAuthStore();

    // Fetch all branch transactions
    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions/branch-transactions?limit=100`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Failed to fetch transactions');
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to fetch transactions');
            }

            setTransactions(result.data || []);
            setFilteredTransactions(result.data || []);

        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error(error.message || 'Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleSearch = () => {
        if (!searchQuery.trim()) {
            setFilteredTransactions(transactions);
            setIsFound(false);
            setMessage("Enter Transaction ID to find records.");
            return;
        }

        const query = searchQuery.trim();
        
        // Search only by Transaction ID
        const results = transactions.filter(transaction => 
            transaction.id.toString() === query
        );

        setFilteredTransactions(results);
        setIsFound(results.length > 0);
        
        if (results.length === 0) {
            setMessage("No transaction found with this ID.");
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const startScanner = (transaction = null) => {
        setSelectedTransaction(transaction);
        setStep(2);
        setScanStatus('scanning');
    }

    useEffect(() => {
        if (step === 2 && scanStatus === 'scanning') {
            scannerRef.current = new Html5QrcodeScanner(
                'qr-scanner',
                {
                    qrbox: {
                        width: 200,
                        height: 200,
                    },
                    fps: 5,
                },
                false
            );

            scannerRef.current.render(
                (decodedText) => {
                    // QR code contains book ID as integer
                    const bookId = parseInt(decodedText);
                    if (isNaN(bookId)) {
                        toast.error('Invalid QR code format');
                        return;
                    }
                    
                    setScannedBookId(bookId);
                    setScanStatus('success');
                    if (scannerRef.current) {
                        scannerRef.current.clear().catch(error => {
                            console.error('Failed to clear scanner:', error);
                        });
                    }
                },
                (error) => {
                    if (!error.includes('NotFoundException')) {
                        console.log('Scan error:', error);
                    }
                }
            );
        }

        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(error => {
                    console.error('Failed to clear scanner:', error);
                });
            }
        };
    }, [step, scanStatus]);

    // Create borrow transaction (Endpoint 1)
    const createBorrowTransaction = async (bookId) => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions/borrow`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        book_id: bookId,
                        // user_id should be automatically determined from the authenticated user
                        // or you might need to pass it if different
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Failed to create borrow transaction');
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to create borrow transaction');
            }

            return result.data; // Return the created transaction

        } catch (error) {
            console.error('Error creating borrow transaction:', error);
            throw error;
        }
    };

    // Process scan outgoing (Endpoint 2)
    const processScanOutgoing = async (transactionId) => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions/scan-outgoing`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        transaction_id: transactionId
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Failed to process outgoing scan');
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to process outgoing scan');
            }

            return result.data;

        } catch (error) {
            console.error('Error processing outgoing scan:', error);
            throw error;
        }
    };

    // Process scan incoming (for returns)
    const processScanIncoming = async (transactionId) => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions/scan-incoming`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        transaction_id: transactionId
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Failed to process incoming scan');
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to process incoming scan');
            }

            return result.data;

        } catch (error) {
            console.error('Error processing incoming scan:', error);
            throw error;
        }
    };

    const handleScanAction = async (actionType) => {
        if (!selectedTransaction) {
            toast.error('No transaction selected');
            return;
        }

        setProcessingAction(true);

        try {
            let result;

            if (actionType === 'outgoing') {
                // For reservations: Convert to borrow and scan outgoing
                if (selectedTransaction.type === 'reservation') {
                    // First create borrow transaction
                    const borrowTransaction = await createBorrowTransaction(scannedBookId);
                    
                    // Then process scan outgoing
                    result = await processScanOutgoing(selectedTransaction.id);
                    
                    toast.success('Reservation converted to borrowing! Book scanned out successfully. Confirmation email sent to user.');
                } 
                // For new borrow transactions (status: pending)
                else if (selectedTransaction.type === 'borrow' && selectedTransaction.status === 'pending') {
                    result = await processScanOutgoing(selectedTransaction.id);
                    toast.success('Book scanned out successfully! Confirmation email sent to user.');
                }
            } 
            else if (actionType === 'incoming') {
                // For returns
                result = await processScanIncoming(selectedTransaction.id);
                toast.success('Book returned successfully! Return confirmation email sent to user.');
            }

            // Refresh transactions to get updated status
            await fetchTransactions();
            
            // Reset for next operation
            setScannedBookId(null);
            setScanStatus('scanning');
            setSelectedTransaction(null);

            // Go back to search after successful scan
            setTimeout(() => {
                handleBack();
            }, 2000);

        } catch (error) {
            console.error(`Error processing ${actionType} scan:`, error);
            toast.error(error.message || `Failed to process ${actionType} scan`);
        } finally {
            setProcessingAction(false);
        }
    }

    const resetScanner = () => {
        setScannedBookId(null);
        setScanStatus('scanning');
        setSelectedTransaction(null);
    }

    const handleBack = () => {
        if (scannerRef.current) {
            scannerRef.current.clear().catch(error => {
                console.error('Failed to clear scanner:', error);
            });
        }
        setStep(1);
        setScannedBookId(null);
        setScanStatus('idle');
        setSelectedTransaction(null);
        setSearchQuery("");
        setFilteredTransactions(transactions);
        setIsFound(false);
    }

    const getTransactionStatus = (transaction) => {
        if (transaction.type === 'reservation') {
            return transaction.transaction_reservation?.is_ready ? 'Ready for Pickup' : 'Reserved';
        } else if (transaction.type === 'borrow') {
            if (transaction.status === 'pending') return 'Ready for Scan';
            if (transaction.status === 'active') return 'Borrowed';
            if (transaction.status === 'completed') return 'Returned';
        }
        return transaction.status;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active':
            case 'Reserved':
                return 'bg-blue-100 text-blue-800';
            case 'Ready for Pickup':
            case 'Ready for Scan':
                return 'bg-green-100 text-green-800';
            case 'Borrowed':
                return 'bg-orange-100 text-orange-800';
            case 'Returned':
            case 'completed':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const canScanTransaction = (transaction) => {
        if (transaction.type === 'reservation') {
            return transaction.transaction_reservation?.is_ready; // Can scan only if reservation is ready
        } else if (transaction.type === 'borrow') {
            return transaction.status === 'pending' || transaction.status === 'active';
        }
        return false;
    };

    const getScanActionText = (transaction) => {
        if (transaction.type === 'reservation') {
            return 'Scan Outgoing (Pickup)';
        } else if (transaction.type === 'borrow') {
            if (transaction.status === 'pending') {
                return 'Scan Outgoing (Borrow)';
            } else if (transaction.status === 'active') {
                return 'Scan Incoming (Return)';
            }
        }
        return 'Scan';
    };

    return(
        <>
            { step === 1 && (
            <div className="bg-gray-100 border border-gray-200 rounded-sm my-6 p-4 flex flex-col justify-center items-center">
                {/* Search Section */}
                <div className="px-6 w-full flex flex-col md:flex-row gap-3 items-center m-4">
                    <div className="w-full rounded-sm flex items-center border my-2 bg-white border-gray-300 py-3 px-4 focus-within:border-blue-400">
                        <Search className="w-5 h-5 text-gray-500 mr-3" />
                        <input
                            type="text"
                            placeholder="Enter Transaction ID"
                            className="outline-none w-full bg-transparent"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                        <button
                            type="button"
                            onClick={handleSearch}
                            disabled={loading}
                            className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:bg-blue-500 disabled:bg-blue-300 transition-all duration-300 ease-in-out"
                        >
                            {loading ? 'Searching...' : 'Find Transaction'}
                        </button>
                    </div>
                </div>

                {/* Results Section */}
                <div className="mt-6 bg-white border border-gray-200 rounded-sm p-6 w-full">
                    {!isFound && !loading && <p className="text-gray-400 text-center">{message}</p>}
                    
                    {loading && (
                        <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400 mx-auto"></div>
                            <p className="text-gray-500 mt-2">Loading transactions...</p>
                        </div>
                    )}

                    {isFound && filteredTransactions.map((transaction) => (
                        <div key={transaction.id} className="mb-4 p-4 border border-gray-200 rounded-sm hover:border-blue-300 transition-colors">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-4 mb-2">
                                        <span className={`px-2 py-1 rounded-sm text-xs font-medium ${getStatusColor(getTransactionStatus(transaction))}`}>
                                            {getTransactionStatus(transaction)}
                                        </span>
                                        <span className="text-sm text-gray-500">Transaction ID: {transaction.id}</span>
                                        <span className="text-sm text-gray-500 capitalize">{transaction.type}</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <span className="text-sm font-medium block">{transaction.transaction_user?.full_name}</span>
                                                <span className="text-xs text-gray-500">{transaction.transaction_user?.email}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Book className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <span className="text-sm font-medium block">{transaction.transaction_book?.title}</span>
                                                <span className="text-xs text-gray-500">by {transaction.transaction_book?.author}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {transaction.transaction_borrowing?.due_date && (
                                        <div className="flex items-center gap-2 mt-2">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <span className="text-sm text-gray-600">
                                                Due: {new Date(transaction.transaction_borrowing.due_date).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}

                                    {transaction.transaction_reservation?.reservation_expires && (
                                        <div className="flex items-center gap-2 mt-2">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <span className="text-sm text-gray-600">
                                                Pickup by: {new Date(transaction.transaction_reservation.reservation_expires).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}

                                    {transaction.qr_scanned && (
                                        <div className="flex items-center gap-2 mt-2">
                                            <CheckCircle className="w-4 h-4 text-green-500" />
                                            <span className="text-sm text-green-600">QR Scanned</span>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex gap-2">
                                    {canScanTransaction(transaction) && (
                                        <button
                                            onClick={() => startScanner(transaction)}
                                            className="rounded-sm cursor-pointer bg-blue-400 text-white py-2 px-4 hover:bg-blue-500 transition-all duration-300 ease-in-out flex items-center gap-2"
                                        >
                                            <Camera className="w-4 h-4" />
                                            {getScanActionText(transaction)}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            )}

            {/* Scanner area */}
            {step === 2 && (
                <div className="bg-gray-100 border border-gray-200 rounded-sm my-6 p-4 flex flex-col justify-center items-center">
                    {/* Header */}
                    <div className="w-full flex justify-between items-center mb-4">
                        <button 
                            onClick={handleBack}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Search
                        </button>
                        
                        {selectedTransaction && (
                            <div className="text-sm text-gray-600 text-right">
                                <div>Transaction: <strong>#{selectedTransaction.id}</strong></div>
                                <div>{selectedTransaction.transaction_user?.full_name} - {selectedTransaction.transaction_book?.title}</div>
                                <div className="text-xs text-gray-500 capitalize">{selectedTransaction.type} • {getTransactionStatus(selectedTransaction)}</div>
                            </div>
                        )}
                    </div>

                    {/* Scanner Container */}
                    <div className="w-full max-w-md bg-black rounded-lg overflow-hidden relative min-h-[200px] flex items-center justify-center">
                        {scanStatus === 'scanning' && (
                            <div className="w-full text-center">
                                <div id="qr-scanner" className="w-full h-[310px]"></div>
                            </div>
                        )}

                        {/* Success State */}
                        {scanStatus === 'success' && (
                            <div className="p-8 text-center w-full bg-gray-900 rounded-lg">
                                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                <h4 className="text-xl font-semibold text-white mb-2">Book Scanned!</h4>
                                <p className="text-gray-300 mb-2">Book ID: <span className="font-mono">{scannedBookId}</span></p>
                                
                                {selectedTransaction && (
                                    <div className="text-sm text-gray-400 mb-4">
                                        Transaction: #{selectedTransaction.id}<br />
                                        {selectedTransaction.transaction_book?.title}<br />
                                        Status: {getTransactionStatus(selectedTransaction)}
                                    </div>
                                )}
                                
                                <div className="flex flex-col gap-3 mt-6">
                                    {/* Show appropriate action based on transaction type and status */}
                                    {(selectedTransaction?.type === 'reservation' || 
                                      (selectedTransaction?.type === 'borrow' && selectedTransaction.status === 'pending')) && (
                                        <button
                                            onClick={() => handleScanAction('outgoing')}
                                            disabled={processingAction}
                                            className="bg-blue-400 w-full text-white py-3 px-6 rounded-sm hover:bg-blue-500 disabled:bg-blue-300 transition-colors flex items-center justify-center gap-2"
                                        >
                                            {processingAction ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-4 h-4" />
                                                    {selectedTransaction?.type === 'reservation' 
                                                        ? 'Confirm Pickup (Scan Outgoing)' 
                                                        : 'Confirm Borrow (Scan Outgoing)'}
                                                </>
                                            )}
                                        </button>
                                    )}
                                    
                                    {selectedTransaction?.type === 'borrow' && selectedTransaction.status === 'active' && (
                                        <button
                                            onClick={() => handleScanAction('incoming')}
                                            disabled={processingAction}
                                            className="bg-green-400 w-full text-white py-3 px-6 rounded-sm hover:bg-green-500 disabled:bg-green-300 transition-colors flex items-center justify-center gap-2"
                                        >
                                            {processingAction ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-4 h-4" />
                                                    Confirm Return (Scan Incoming)
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                                
                                <button
                                    onClick={resetScanner}
                                    disabled={processingAction}
                                    className="mt-4 text-gray-400 hover:text-gray-200 text-sm transition-colors disabled:text-gray-600"
                                >
                                    Scan different book
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Instructions */}
                    <div className="mt-4 text-center text-gray-600">
                        <p className="text-sm text-gray-500">
                            {selectedTransaction?.type === 'reservation' 
                                ? 'Scan book QR code to convert reservation to borrowing'
                                : selectedTransaction?.type === 'borrow' && selectedTransaction.status === 'pending'
                                ? 'Scan book QR code to complete borrow process'
                                : selectedTransaction?.type === 'borrow' && selectedTransaction.status === 'active'
                                ? 'Scan book QR code to process return'
                                : 'Position QR code within the frame to scan'}
                        </p>
                    </div>
                </div>
            )}
        </>
    )
}

export default ScanBook;