import React, { useState } from 'react';
import { Eye, EyeOff, Copy, RefreshCw } from 'lucide-react';
import { formatCurrency, copyToClipboard } from '../../utils/helpers';

const BalanceCard = ({ balance, walletId }) => {
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(walletId);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl shadow-xl p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-primary-100">Total Balance</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
          <button
            onClick={handleRefresh}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-4xl font-bold">
          {showBalance ? formatCurrency(balance) : '••••••'}
        </p>
        <p className="text-primary-200 text-sm mt-1">Available Balance</p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/20">
        <div>
          <p className="text-xs text-primary-200 mb-1">Wallet ID</p>
          <p className="font-mono text-sm">{walletId?.slice(0, 16)}...</p>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
        >
          <Copy className="w-4 h-4" />
          <span className="text-sm">{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
};

export default BalanceCard;