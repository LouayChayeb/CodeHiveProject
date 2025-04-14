'use client';

import { useEffect, useState } from "react";
import { FaMoneyBillWave, FaHistory, FaUserGraduate } from "react-icons/fa";
import { FiRefreshCw } from "react-icons/fi";

interface Payment {
  _id: string;
  session_id: string;
  payment_status: string;
  amount: number;
  currency: string;
  from_user_id: string;
  to_user_id: string;
  createdAt: string;
}

interface DashboardData {
  payments: Payment[];
  stats: {
    total_earnings: number;
    total_payments: number;
  };
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
  };
}

const TutorDashboard = () => {
  const [currentTutorId, setCurrentTutorId] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCurrentUserID = async () => {
      try {
        const response = await fetch(process.env.NEXT_PUBLIC_GET_CURRENT_ID as string, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!response.ok) throw new Error("Failed to fetch current user");
        const data = await response.json();
        setCurrentTutorId(data.userID);
      } catch (err) {
        console.error("Error fetching current user:", err);
        setError("Failed to load tutor information");
        setLoading(false);
      }
    };
    fetchCurrentUserID();
  }, []);

  useEffect(() => {
    if (!currentTutorId) return;
    const fetchPaymentData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:7000/api/payment/my-payments?tutorID=${currentTutorId}`
        );
        if (!response.ok) throw new Error("Failed to fetch payment data");
        const data = await response.json();
        if (data.success) {
          setDashboardData(data.data);
        } else {
          throw new Error(data.error || "Unknown error");
        }
      } catch (err) {
        console.error("Error fetching payments:", err);
        setError(err instanceof Error ? err.message : "Failed to load payments");
      } finally {
        setLoading(false);
      }
    };
    fetchPaymentData();
  }, [currentTutorId]);

  const refreshData = async () => {
    if (!currentTutorId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `http://localhost:7000/api/payment/my-payments?tutorID=${currentTutorId}`
      );
      const data = await response.json();
      setDashboardData(data.data);
    } catch (err) {
      console.error("Error refreshing data:", err);
      setError("Failed to refresh data");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading && !dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500 dark:border-indigo-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 dark:border-red-400 text-red-700 dark:text-red-300 p-6 rounded-lg shadow-lg">
          <p className="font-medium">{error}</p>
          <button
            onClick={refreshData}
            className="mt-3 inline-flex items-center px-4 py-2 bg-red-500 dark:bg-red-600 text-white rounded-md hover:bg-red-600 dark:hover:bg-red-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl w-full space-y-8">
        {/* Header Section */}
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Tutor Dashboard
          </h1>
          <button
            onClick={refreshData}
            className="flex items-center gap-2 bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white px-5 py-2 rounded-full shadow-md transition-all duration-300 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (
              <FiRefreshCw className="animate-spin text-xl" />
            ) : (
              <FiRefreshCw className="text-xl" />
            )}
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-full">
                <FaMoneyBillWave className="text-green-600 dark:text-green-400 text-2xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  €{dashboardData?.stats.total_earnings.toFixed(2) || '0.00'}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-full">
                <FaHistory className="text-blue-600 dark:text-blue-400 text-2xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Sessions</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {dashboardData?.stats.total_payments || 0}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/50 rounded-full">
                <FaUserGraduate className="text-purple-600 dark:text-purple-400 text-2xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Students</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {new Set(dashboardData?.payments.map(p => p.from_user_id)).size || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Payment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Student ID
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {dashboardData?.payments.length ? (
                  dashboardData.payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                        €{payment.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            payment.payment_status === 'succeeded'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
                          }`}
                        >
                          {payment.payment_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(payment.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {payment.from_user_id}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      No payments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {dashboardData?.pagination && (
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing page {dashboardData.pagination.current_page} of {dashboardData.pagination.total_pages}
              </div>
              <div className="flex gap-3">
                <button
                  disabled={dashboardData.pagination.current_page === 1}
                  className="px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <button
                  disabled={dashboardData.pagination.current_page === dashboardData.pagination.total_pages}
                  className="px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default TutorDashboard;