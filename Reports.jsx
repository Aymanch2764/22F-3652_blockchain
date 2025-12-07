import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Download, 
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  PieChart
} from 'lucide-react';
import { 
  getTransactionHistory, 
  getZakatHistory, 
  calculateZakat,
  getBalance 
} from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, zakat, transactions
  const [dateRange, setDateRange] = useState('month'); // week, month, year, all
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState({
    balance: 0,
    totalReceived: 0,
    totalSent: 0,
    transactionCount: 0,
    zakatPaid: 0,
    zakatDue: 0,
  });

  const walletId = localStorage.getItem('wallet_id');

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      const [balanceData, txHistory, zakatData, zakatCalc] = await Promise.all([
        getBalance(walletId),
        getTransactionHistory(walletId),
        getZakatHistory(walletId),
        calculateZakat(walletId)
      ]);

      // Calculate statistics
      const sentTx = txHistory.transactions?.filter(tx => tx.sender_wallet_id === walletId) || [];
      const receivedTx = txHistory.transactions?.filter(tx => tx.receiver_wallet_id === walletId) || [];
      
      const totalSent = sentTx.reduce((sum, tx) => sum + tx.amount, 0);
      const totalReceived = receivedTx.reduce((sum, tx) => sum + tx.amount, 0);

      setReportData({
        balance: balanceData.balance || 0,
        totalReceived,
        totalSent,
        transactionCount: txHistory.transactions?.length || 0,
        zakatPaid: zakatData.total_zakat_paid || 0,
        zakatDue: zakatCalc.monthly_zakat || 0,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const data = {
      report_date: new Date().toISOString(),
      wallet_id: walletId,
      period: dateRange,
      ...reportData
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallet-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link to="/dashboard" className="mr-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="text-gray-600">Financial overview and insights</p>
            </div>
          </div>
          <button
            onClick={handleExport}
            className="btn-secondary flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>

        {/* Tabs */}
        <div className="card mb-6">
          <div className="flex space-x-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-4 font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('zakat')}
              className={`pb-3 px-4 font-medium transition-colors ${
                activeTab === 'zakat'
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Zakat Reports
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`pb-3 px-4 font-medium transition-colors ${
                activeTab === 'transactions'
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Transaction Analysis
            </button>
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="card mb-6">
          <div className="flex items-center space-x-4">
            <Calendar className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Period:</span>
            <div className="flex space-x-2">
              {['week', 'month', 'year', 'all'].map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    dateRange === range
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card bg-gradient-to-br from-primary-500 to-primary-700 text-white">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-primary-100">Current Balance</p>
                  <DollarSign className="w-6 h-6 text-primary-100" />
                </div>
                <p className="text-3xl font-bold">{formatCurrency(reportData.balance)}</p>
              </div>

              <div className="card bg-gradient-to-br from-green-500 to-green-700 text-white">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-green-100">Total Received</p>
                  <TrendingUp className="w-6 h-6 text-green-100" />
                </div>
                <p className="text-3xl font-bold">{formatCurrency(reportData.totalReceived)}</p>
              </div>

              <div className="card bg-gradient-to-br from-red-500 to-red-700 text-white">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-red-100">Total Sent</p>
                  <TrendingDown className="w-6 h-6 text-red-100" />
                </div>
                <p className="text-3xl font-bold">{formatCurrency(reportData.totalSent)}</p>
              </div>

              <div className="card bg-gradient-to-br from-purple-500 to-purple-700 text-white">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-purple-100">Transactions</p>
                  <FileText className="w-6 h-6 text-purple-100" />
                </div>
                <p className="text-3xl font-bold">{reportData.transactionCount}</p>
              </div>
            </div>

            {/* Net Flow */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Net Cash Flow</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Inflow</p>
                  <p className="text-2xl font-bold text-green-600">
                    +{formatCurrency(reportData.totalReceived)}
                  </p>
                </div>
                <div className="text-4xl text-gray-300">−</div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Outflow</p>
                  <p className="text-2xl font-bold text-red-600">
                    −{formatCurrency(reportData.totalSent)}
                  </p>
                </div>
                <div className="text-4xl text-gray-300">=</div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Net Flow</p>
                  <p className={`text-2xl font-bold ${
                    reportData.totalReceived - reportData.totalSent >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {reportData.totalReceived - reportData.totalSent >= 0 ? '+' : ''}
                    {formatCurrency(reportData.totalReceived - reportData.totalSent)}
                  </p>
                </div>
              </div>
            </div>

            {/* Transaction Breakdown */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Transaction Breakdown</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600">Received</span>
                      <span className="text-sm font-medium text-gray-900">
                        {reportData.transactionCount > 0
                          ? Math.round((reportData.totalReceived / (reportData.totalReceived + reportData.totalSent)) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full"
                        style={{ 
                          width: reportData.transactionCount > 0
                            ? `${(reportData.totalReceived / (reportData.totalReceived + reportData.totalSent)) * 100}%`
                            : '0%'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600">Sent</span>
                      <span className="text-sm font-medium text-gray-900">
                        {reportData.transactionCount > 0
                          ? Math.round((reportData.totalSent / (reportData.totalReceived + reportData.totalSent)) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-red-600 h-2 rounded-full"
                        style={{ 
                          width: reportData.transactionCount > 0
                            ? `${(reportData.totalSent / (reportData.totalReceived + reportData.totalSent)) * 100}%`
                            : '0%'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Zakat Tab */}
        {activeTab === 'zakat' && (
          <div className="space-y-6">
            {/* Zakat Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card">
                <p className="text-sm text-gray-600 mb-1">Total Zakat Paid</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(reportData.zakatPaid)}
                </p>
              </div>

              <div className="card">
                <p className="text-sm text-gray-600 mb-1">Monthly Zakat Due</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(reportData.zakatDue)}
                </p>
              </div>

              <div className="card">
                <p className="text-sm text-gray-600 mb-1">Zakat Percentage</p>
                <p className="text-2xl font-bold text-gray-900">2.5%</p>
              </div>
            </div>

            {/* Zakat Information */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">About Zakat</h3>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-purple-900">
                  <strong>📿 What is Zakat?</strong>
                  <br />
                  Zakat is one of the Five Pillars of Islam, requiring Muslims to donate 2.5% of their wealth annually to charity.
                  This system automatically calculates and deducts your monthly Zakat (2.5% ÷ 12 = 0.208% per month).
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Current Balance:</span>
                  <span className="font-medium text-gray-900">{formatCurrency(reportData.balance)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Annual Zakat (2.5%):</span>
                  <span className="font-medium text-gray-900">{formatCurrency(reportData.balance * 0.025)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Monthly Zakat:</span>
                  <span className="font-medium text-gray-900">{formatCurrency(reportData.zakatDue)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Next Deduction Date:</span>
                  <span className="font-medium text-gray-900">1st of next month</span>
                </div>
              </div>
            </div>

            {/* Zakat History */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Zakat Payment History</h3>
              <div className="text-center py-8 text-gray-500">
                <p>No Zakat payments recorded yet</p>
                <p className="text-sm mt-2">Zakat deductions will appear here automatically</p>
              </div>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="space-y-6">
            {/* Transaction Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Sent Transactions</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-red-600">
                      {formatCurrency(reportData.totalSent)}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">Total amount sent</p>
                  </div>
                  <TrendingDown className="w-12 h-12 text-red-300" />
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Received Transactions</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-green-600">
                      {formatCurrency(reportData.totalReceived)}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">Total amount received</p>
                  </div>
                  <TrendingUp className="w-12 h-12 text-green-300" />
                </div>
              </div>
            </div>

            {/* Average Transaction */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Average Transaction Value</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Overall Average</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatCurrency(
                      reportData.transactionCount > 0
                        ? (reportData.totalReceived + reportData.totalSent) / reportData.transactionCount
                        : 0
                    )}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Avg. Received</p>
                  <p className="text-xl font-bold text-green-600">
                    {formatCurrency(reportData.totalReceived / (reportData.transactionCount || 1))}
                  </p>
                </div>
                <div className="bg-red-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Avg. Sent</p>
                  <p className="text-xl font-bold text-red-600">
                    {formatCurrency(reportData.totalSent / (reportData.transactionCount || 1))}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link to="/transactions" className="btn-secondary flex items-center justify-center">
                  <FileText className="w-5 h-5 mr-2" />
                  View All Transactions
                </Link>
                <Link to="/send" className="btn-primary flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Send Money
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;