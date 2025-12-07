import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Wallet, 
  Send, 
  ArrowDownLeft, 
  Clock, 
  TrendingUp, 
  Shield,
  Menu,
  X,
  LogOut,
  User,
  Grid,
  FileText,
  Settings
} from 'lucide-react';
import BalanceCard from './BalanceCard';
import { 
  getBalance, 
  getTransactionHistory, 
  getBlockchainStats,
  getPendingTransactions 
} from '../../services/api';
import { formatCurrency, shortenHash, getRelativeTime } from '../../utils/helpers';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, walletId, logout } = useAuth();
  
  const [balance, setBalance] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [stats, setStats] = useState({
    totalBlocks: 0,
    pendingTransactions: 0,
    difficulty: 4
  });
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [walletId]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch balance
      const balanceData = await getBalance(walletId);
      setBalance(balanceData.balance);

      // Fetch recent transactions
      const txHistory = await getTransactionHistory(walletId);
      setRecentTransactions(txHistory.transactions?.slice(0, 5) || []);

      // Fetch blockchain stats
      const blockchainStats = await getBlockchainStats();
      setStats({
        totalBlocks: blockchainStats.total_blocks,
        pendingTransactions: blockchainStats.pending_transactions,
        difficulty: blockchainStats.difficulty
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Sidebar Navigation
  const navigation = [
    { name: 'Dashboard', icon: Grid, path: '/dashboard', active: true },
    { name: 'Send Money', icon: Send, path: '/send' },
    { name: 'Transactions', icon: Clock, path: '/transactions' },
    { name: 'Block Explorer', icon: Shield, path: '/explorer' },
    { name: 'Reports', icon: FileText, path: '/reports' },
    { name: 'Wallet Profile', icon: User, path: '/wallet' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-50 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
          <div className="flex items-center">
            <Wallet className="w-8 h-8 text-primary-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">CryptoWallet</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`
                flex items-center px-4 py-3 rounded-lg transition-colors
                ${item.active 
                  ? 'bg-primary-50 text-primary-700' 
                  : 'text-gray-700 hover:bg-gray-100'
                }
              `}
            >
              <item.icon className="w-5 h-5 mr-3" />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Profile */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center mb-2">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-700"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Wallet: {walletId?.slice(0, 10)}...</span>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Balance Card */}
              <BalanceCard balance={balance} walletId={walletId} />

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link to="/send" className="card hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <Send className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="font-semibold text-gray-900">Send Money</h3>
                      <p className="text-sm text-gray-500">Transfer to another wallet</p>
                    </div>
                  </div>
                </Link>

                <Link to="/transactions" className="card hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <ArrowDownLeft className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="font-semibold text-gray-900">Receive</h3>
                      <p className="text-sm text-gray-500">View transaction history</p>
                    </div>
                  </div>
                </Link>

                <Link to="/explorer" className="card hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <Shield className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="font-semibold text-gray-900">Explorer</h3>
                      <p className="text-sm text-gray-500">View blockchain</p>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Blocks</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalBlocks}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pending Transactions</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stats.pendingTransactions}</p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Difficulty</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{'0'.repeat(stats.difficulty)}</p>
                    </div>
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-red-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Recent Transactions</h2>
                  <Link to="/transactions" className="text-sm text-primary-600 hover:text-primary-700">
                    View All
                  </Link>
                </div>

                {recentTransactions.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No transactions yet</p>
                    <Link to="/send" className="text-primary-600 hover:text-primary-700 text-sm mt-2 inline-block">
                      Send your first transaction
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentTransactions.map((tx) => (
                      <div key={tx.tx_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            tx.sender_wallet_id === walletId ? 'bg-red-100' : 'bg-green-100'
                          }`}>
                            {tx.sender_wallet_id === walletId ? (
                              <Send className="w-5 h-5 text-red-600" />
                            ) : (
                              <ArrowDownLeft className="w-5 h-5 text-green-600" />
                            )}
                          </div>
                          <div className="ml-3">
                            <p className="font-medium text-gray-900">
                              {tx.sender_wallet_id === walletId ? 'Sent' : 'Received'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {shortenHash(tx.tx_id)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-medium ${
                            tx.sender_wallet_id === walletId ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {tx.sender_wallet_id === walletId ? '-' : '+'}
                            {formatCurrency(tx.amount)}
                          </p>
                          <p className="text-sm text-gray-500">{getRelativeTime(tx.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;