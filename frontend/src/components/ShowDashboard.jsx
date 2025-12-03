import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Chart from "./Chart";
import Modal from './modals/Modal';
import ScanBook from './modals/ScanBook';
import GenerateReport from './modals/GenerateReport';
import TriggerReminder from './TriggerReminder';
import useAuthStore from "../stores/useAuthStore";

const ShowDashboard = ({ isAdmin }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const { token } = useAuthStore();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/analytics/dashboard-totals`,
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
        throw new Error(result.error || result.message || 'Failed to fetch dashboard data');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch dashboard data');
      }

      setDashboardData(result.data);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error(error.message || 'Failed to load dashboard data');
      // Set fallback data
      setDashboardData({
        books_due: 0,
        book_transfers: 0,
        books_available: 0,
        system_users: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = () => {
    setIsReportModalOpen(true);
  };

  const handleReportGenerated = () => {
    setIsReportModalOpen(false);
    toast.success('Report generated successfully!');
  };

  if (loading) {
    return (
      <div className="text-gray-600">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="w-full md:max-w-xl">
            <h4 className="text-lg font-bold mb-2">Dashboard</h4>
          </div>
        </div>
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
            <p className="text-sm text-gray-500 mt-2">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-gray-600">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="w-fit md:max-w-xl">
          <h4 className="text-lg font-bold mb-2">Dashboard</h4>
        </div>

        <div className="w-full flex flex-col md:flex-row justify-end gap-2 items-center">
         
          <button
            type="button"
            onClick={() => setIsScannerModalOpen(true)}
            className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"
          >
            + Start Scanner
          </button>
        <div>
            <TriggerReminder />
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={handleGenerateReport}
              className="rounded-sm cursor-pointer w-full md:w-auto bg-gray-800 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"
            >
              + Generate Report
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="mt-8 md:mt-12">
        <div className="flex flex-col md:flex-row gap-6 justify-between items-stretch">
          {/* System Users */}
          <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-400">System Users</p>
            </div>
            <div>
              <h1 className="text-7xl my-8 font-bold text-gray-700">
                {dashboardData?.system_users || 0}
              </h1>
            </div>
          </div>

          {/* Books Available */}
          <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-400">Books Available (Stock)</p>
            </div>
            <div>
              <h1 className="text-7xl my-8 font-bold text-gray-700">
                {dashboardData?.books_available || 0}
              </h1>
            </div>
          </div>

          {/* Book Transfers */}
          <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-400">Book Transfers</p>
            </div>
            <div>
              <h1 className="text-7xl my-8 font-bold text-gray-700">
                {dashboardData?.book_transfers || 0}
              </h1>
            </div>
          </div>

          {/* Books Due */}
          <div className="bg-amber-50 border border-amber-200 hover:border-amber-300 w-full md:w-[20em] px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-400">Books Due</p>
            </div>
            <div>
              <h1 className="text-7xl text-amber-500 my-8 font-bold">
                {dashboardData?.books_due || 0}
              </h1>
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="flex gap-6 justify-start items-center my-8">
          <div className="bg-gray-50 border border-gray-200 hover:border-gray-300 w-full px-6 py-4 rounded-sm transition-all duration-300 ease-in-out cursor-default">
            <Chart />
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal
        isOpen={isScannerModalOpen}
        onClose={() => setIsScannerModalOpen(false)}
        title="Scan Book"
        size="xl"
      >
        <ScanBook />
      </Modal>

      <Modal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        title="Generate Report"
        size="lg"
      >
        <GenerateReport onReportGenerated={handleReportGenerated} />
      </Modal>
    </div>
  );
};

export default ShowDashboard;