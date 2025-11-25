import { useState, useRef, useEffect } from 'react';
import { Search, ArrowLeft, Camera, CheckCircle, X } from "lucide-react";
import { Html5QrcodeScanner } from 'html5-qrcode';

const ScanTransfer = () => {
    const [message, setMessage] = useState("Search user by ID Number to see borrow record.");
    const [user, setUser] = useState([{id:1, name: "John Doe"}]);
    const [isFound, setIsFound] = useState(false);
    const [step, setStep] = useState(1);
    const [scannedBookId, setScannedBookId] = useState(null);
    const [scanStatus, setScanStatus] = useState('idle');
    const scannerRef = useRef(null);

    const handleScan = () => {
        setIsFound(true);
    }

    const startScanner = () => {
        setStep(2);
        setScanStatus('scanning');
    }

    useEffect(() => {
        if (step === 2 && scanStatus === 'scanning') {
            // Initialize scanner with simplified configuration
            scannerRef.current = new Html5QrcodeScanner(
                'qr-scanner',
                {
                    qrbox: {
                        width: 200,
                        height: 200,
                    },
                    fps: 5,
                    // Remove supportedScanTypes to fix the error
                },
                false // verbose mode
            );

            scannerRef.current.render(
                (decodedText) => {
                    // Success callback
                    setScannedBookId(decodedText);
                    setScanStatus('success');
                    if (scannerRef.current) {
                        scannerRef.current.clear().catch(error => {
                            console.error('Failed to clear scanner:', error);
                        });
                    }
                },
                (error) => {
                    // Error callback - ignore most errors and keep scanning
                    // Only log meaningful errors, not the continuous scanning errors
                    if (!error.includes('NotFoundException')) {
                        console.log('Scan error:', error);
                    }
                }
            );
        }

        // Cleanup function
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(error => {
                    console.error('Failed to clear scanner:', error);
                });
            }
        };
    }, [step, scanStatus]);

    const handleAction = (actionType) => {
        console.log(`${actionType} action for book ${scannedBookId}`);
        // Here you would typically make an API call to update the book status
        
        // Reset for next scan or go back to step 1
        setScannedBookId(null);
        setScanStatus('scanning');
        
        // Optional: Go back to user search after successful action
        // setStep(1);
    }

    const resetScanner = () => {
        setScannedBookId(null);
        setScanStatus('scanning');
    }

    const handleBack = () => {
        // Clean up scanner before going back
        if (scannerRef.current) {
            scannerRef.current.clear().catch(error => {
                console.error('Failed to clear scanner:', error);
            });
        }
        setStep(1);
        setScannedBookId(null);
        setScanStatus('idle');
    }

    return(
        <>
            {step === 1 && (
                <div className="flex justify-center items-center py-8 my-4">
                     <button
                        onClick={() => startScanner()}
                        className="bg-blue-400 w-full md:max-w-sm text-white py-3 px-6 rounded-sm hover:bg-blue-700 transition-all duration-300 ease-in-out flex items-center justify-center gap-2"
                    >
                        
                        Start Scanning
                    </button>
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
                            Back
                        </button>
                        <div className="w-20"></div>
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
                                <h4 className="text-xl font-semibold text-white mb-2">Found!</h4>
                                <p className="text-gray-300 mb-4">Book ID: <span className="font-mono">{scannedBookId}</span></p>
                                
                                <div className="flex flex-col md:flex-row gap-3 mt-6">
                                    <button
                                        onClick={() => handleAction('incoming')}
                                        className="bg-green-400 w-full text-white py-3 px-6 rounded-sm hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        
                                        Incoming
                                    </button>
                                    <button
                                        onClick={() => handleAction('outgoing')}
                                        className="bg-blue-400 w-full text-white py-3 px-6 rounded-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                       
                                     Outgoing
                                    </button>
                                </div>
                                
                                <button
                                    onClick={resetScanner}
                                    className="mt-4 text-gray-400 hover:text-gray-200 text-sm transition-colors"
                                >
                                    Scan another book
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Instructions */}
                    <div className="mt-4 text-center text-gray-600">
                        <p className="text-sm text-gray-500">Make sure the code is clearly visible and well-lit</p>
                    </div>
                </div>
            )}
        </>
    )
}

export default ScanTransfer;