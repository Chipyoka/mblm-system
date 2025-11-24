import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Chart = () => {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call to fetch borrowing data
    const fetchBorrowingData = () => {
      setLoading(true);
      
      setTimeout(() => {
        // Sample data for the last 6 weeks
        const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
        const booksBorrowed = [45, 52, 38, 61, 55, 48]; // Books borrowed (outs)
        const booksReturned = [42, 48, 35, 58, 52, 45]; // Books returned (ins)

        setChartData({
          labels: weeks,
          datasets: [
            {
              label: 'Books Borrowed',
              data: booksBorrowed,
              backgroundColor: 'rgba(251, 191, 36, 1.0)', // blue-400 with opacity
              borderColor: 'rgb(251, 191, 36)', // blue-400
              borderWidth: 1,
              borderRadius: 4,
            },
            {
              label: 'Books Returned',
              data: booksReturned,
              backgroundColor: 'rgba(59, 130, 246, 0.8)', // blue-400 with opacity
              borderColor: 'rgb(59, 130, 246)', // blue-400
              borderWidth: 1,
              borderRadius: 4,
            },
          ],
        });
        
        setLoading(false);
      }, 1000);
    };

    fetchBorrowingData();
  }, []);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
      title: {
        display: false,
        text: 'Book Borrowing Activity - Weekly Overview',
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: {
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${context.parsed.y} books`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          font: {
            size: 11,
          },
          callback: function(value) {
            return value + ' books';
          },
        },
        title: {
          display: true,
          text: 'Number of Books',
          font: {
            size: 12,
            weight: 'bold',
          },
        },
      },
    },
    maintainAspectRatio: false,
  };

  if (loading) {
    return (
      <div className="bg-white rounded-sm border border-gray-200 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-sm text-gray-500 mt-2">Loading chart data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-gray-600 w-full h-fit">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">Library Analytics</h2>
          <p className="text-sm text-gray-400">Weekly overview of book borrowing and returns</p>
        </div>
      </div>

      <div className="bg-white rounded-sm p-6">
        <div className="h-84 hidden md:block">
          <Bar data={chartData} options={options} />
        </div>
        
        {/* Summary Statistics */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-amber-50 border border-amber-100 rounded-sm p-4">
            <h3 className="text-sm font-medium text-amber-400">Total Borrowed</h3>
            <p className="text-2xl font-bold text-amber-400 mt-1">
              {chartData.datasets[0]?.data.reduce((a, b) => a + b, 0) || 0}
            </p>
     
          </div>
          
          <div className="bg-blue-50 border border-blue-100 rounded-sm p-4">
            <h3 className="text-sm font-medium text-blue-400">Total Returned</h3>
            <p className="text-2xl font-bold text-blue-400 mt-1">
              {chartData.datasets[1]?.data.reduce((a, b) => a + b, 0) || 0}
            </p>
          </div>
          
          <div className="bg-gray-50 border border-gray-100 rounded-sm p-4">
            <h3 className="text-sm font-medium text-gray-800">Net Change</h3>
            <p className="text-2xl font-bold text-gray-600 mt-1">
              {((chartData.datasets[0]?.data.reduce((a, b) => a + b, 0) || 0) - 
                (chartData.datasets[1]?.data.reduce((a, b) => a + b, 0) || 0))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chart;