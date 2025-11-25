// components/TestPDFGeneration.jsx
import { generateSingleBookPDF, generateMultipleBooksPDF } from '../utils/pdfGenerator';

const TestPDFGeneration = () => {
  const sampleBook = {
    id: 'BK-001',
    title: 'Sample Book Title'
  };

  const sampleBooks = [
    { id: 'BK-001', title: 'The Great Gatsby' },
    { id: 'BK-002', title: 'To Kill a Mockingbird' },
    { id: 'BK-003', title: '1984' },
    { id: 'BK-004', title: 'Pride and Prejudice' },
  ];

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-bold">Test PDF Generation</h2>
      
      <button
        onClick={() => generateSingleBookPDF(sampleBook)}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        Test Single Book PDF
      </button>
      
      <button
        onClick={() => generateMultipleBooksPDF(sampleBooks)}
        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
      >
        Test Multiple Books PDF
      </button>
    </div>
  );
};

export default TestPDFGeneration;