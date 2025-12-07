import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Send, ArrowDownLeft, Clock } from 'lucide-react';
import { getTransactionHistory } from '../../services/api';
import { 
  formatCurrency, 
  shortenHash, 
  getRelativeTime, 
  getStatusColor,
  getTransactionTypeIcon 
} from '../../utils/helpers';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, sent, received
  const [filterStatus, setFilterStatus] = useState('all'); // all, pending, mined

  const walletId = localStorage.getItem('wallet_id');

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactionsList();
  }, [transactions, searchTerm, filterType, filterStatus]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await getTransactionHistory(walletId);
      setTransactions(response.transactions || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTransactionsList = () => {
    let filtered = [...transactions];

    // Filter by type
    if (filterType === 'sent') {
      filtered = filtered.filter(tx => tx.sender_wallet_id === walletId);
    } else if (filterType === 'received') {
      filtered = filtered.filter(tx => tx.receiver_wallet_id === walletId);
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(tx => tx.status === filterStatus);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(tx =>
        tx.tx_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.receiver_wallet_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.sender_wallet_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTransactions(filtered);
  };

  const getTransactionDirection = (tx) => {
    return tx.sender_wallet_id === walletId ? 'sent' : 'received';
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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link to="/dashboard" className="mr-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>
          </div>
          <Link to="/send" className="btn-primary flex items-center">
            <Send className="w-4 h-4 mr-2" />
            Send Money
          </Link>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input-field"
            >
              <option value="all">All Transactions</option>
              <option value="sent">Sent Only</option>
              <option value="received">Received Only</option>
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="mined">Mined</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
            <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Total Sent</p>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(
                transactions
                  .filter(tx => tx.sender_wallet_id === walletId)
                  .reduce((sum, tx) => sum + tx.amount, 0)
              )}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Total Received</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(
                transactions
                  .filter(tx => tx.receiver_wallet_id === walletId)
                  .reduce((sum, tx) => sum + tx.amount, 0)
              )}
            </p>
          </div>
        </div>

        {/* Transactions List */}
        <div className="card">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Transactions Found</h3>
              <p className="text-gray-500 mb-4">
                {transactions.length === 0 
                  ? "You haven't made any transactions yet"
                  : "No transactions match your filters"
                }
              </p>
              {transactions.length === 0 && (
                <Link to="/send" className="btn-primary inline-flex items-center">
                  <Send className="w-4 h-4 mr-2" />
                  Send Your First Transaction
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((tx) => {
                const direction = getTransactionDirection(tx);
                const isSent = direction === 'sent';

                return (
                  <div 
                    key={tx.tx_id} 
                    className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      {/* Left Side */}
                      <div className="flex items-start flex-1">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isSent ? 'bg-red-100' : 'bg-green-100'
                        }`}>
                          {isSent ? (
                            <Send className="w-6 h-6 text-red-600" />
                          ) : (
                            <ArrowDownLeft className="w-6 h-6 text-green-600" />
                          )}
                        </div>
                        
                        <div className="ml-4 flex-1">
                          <div className="flex items-center">
                            <h3 className="font-semibold text-gray-900">
                              {isSent ? 'Sent' : 'Received'}
                            </h3>
                            <span className={`ml-2 text-xs px-2 py-1 rounded ${getStatusColor(tx.status)}`}>
                              {tx.status}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1">
                            {isSent ? 'To: ' : 'From: '}
                            <code className="font-mono">
                              {shortenHash(isSent ? tx.receiver_wallet_id : tx.sender_wallet_id)}
                            </code>
                          </p>
                          
                          <div className="flex items-center mt-2 text-xs text-gray-500">
                            <span>TX: {shortenHash(tx.tx_id)}</span>
                            <span className="mx-2">•</span>
                            <span>{getRelativeTime(tx.timestamp)}</span>
                          </div>

                          {tx.note && (
                            <p className="text-sm text-gray-600 mt-2 italic">
                              "{tx.note}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Side */}
                      <div className="text-right ml-4">
                        <p className={`text-lg font-bold ${
                          isSent ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {isSent ? '-' : '+'}
                          {formatCurrency(tx.amount)}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {getTransactionTypeIcon(tx.tx_type)} {tx.tx_type?.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;