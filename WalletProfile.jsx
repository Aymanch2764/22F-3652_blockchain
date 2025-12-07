import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Wallet, 
  Key, 
  Copy, 
  Eye, 
  EyeOff, 
  Shield, 
  Download,
  ArrowLeft,
  AlertTriangle
} from 'lucide-react';
import { getWalletDetails, getUTXOs } from '../../services/api';
import { formatCurrency, copyToClipboard, shortenHash } from '../../utils/helpers';

const WalletProfile = () => {
  const [walletData, setWalletData] = useState(null);
  const [utxos, setUtxos] = useState([]);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState({
    walletId: false,
    publicKey: false,
    privateKey: false,
  });

  const walletId = localStorage.getItem('wallet_id');
  const publicKey = localStorage.getItem('public_key');
  const privateKey = localStorage.getItem('private_key');

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const [details, utxoData] = await Promise.all([
        getWalletDetails(walletId),
        getUTXOs(walletId)
      ]);
      
      setWalletData(details);
      setUtxos(utxoData.utxos || []);
    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (field, value) => {
    const success = await copyToClipboard(value);
    if (success) {
      setCopied({ ...copied, [field]: true });
      setTimeout(() => {
        setCopied({ ...copied, [field]: false });
      }, 2000);
    }
  };

  const handleDownloadKeys = () => {
    const data = {
      wallet_id: walletId,
      public_key: publicKey,
      private_key: privateKey,
      created_at: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallet-${walletId}.json`;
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
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link to="/dashboard" className="mr-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Wallet Profile</h1>
          </div>
          <button
            onClick={handleDownloadKeys}
            className="btn-secondary flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Keys
          </button>
        </div>

        {/* Wallet Overview */}
        <div className="card mb-6">
          <div className="flex items-center mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Wallet className="w-8 h-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-bold text-gray-900">Your Wallet</h2>
              <p className="text-gray-600">Secure Blockchain Wallet</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Balance</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(walletData?.balance || 0)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Total Received</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(walletData?.total_received || 0)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Total Sent</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(walletData?.total_sent || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Wallet ID */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Wallet ID</h3>
            <Shield className="w-5 h-5 text-green-600" />
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <code className="text-sm font-mono text-gray-900 break-all">{walletId}</code>
              <button
                onClick={() => handleCopy('walletId', walletId)}
                className="ml-4 p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                {copied.walletId ? (
                  <span className="text-green-600 text-sm">Copied!</span>
                ) : (
                  <Copy className="w-5 h-5 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Public Key */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Public Key</h3>
            <Key className="w-5 h-5 text-blue-600" />
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <code className="text-xs font-mono text-gray-700 break-all whitespace-pre-wrap flex-1">
                {publicKey}
              </code>
              <button
                onClick={() => handleCopy('publicKey', publicKey)}
                className="ml-4 p-2 hover:bg-gray-200 rounded-lg transition-colors flex-shrink-0"
              >
                {copied.publicKey ? (
                  <span className="text-green-600 text-sm">Copied!</span>
                ) : (
                  <Copy className="w-5 h-5 text-gray-600" />
                )}
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Share this key to receive transactions
          </p>
        </div>

        {/* Private Key */}
        <div className="card mb-6 border-2 border-red-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <h3 className="text-lg font-bold text-gray-900">Private Key</h3>
              <AlertTriangle className="w-5 h-5 text-red-600 ml-2" />
            </div>
            <button
              onClick={() => setShowPrivateKey(!showPrivateKey)}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              {showPrivateKey ? (
                <>
                  <EyeOff className="w-5 h-5 mr-2" />
                  <span className="text-sm">Hide</span>
                </>
              ) : (
                <>
                  <Eye className="w-5 h-5 mr-2" />
                  <span className="text-sm">Show</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-red-800">
              <strong>⚠️ Warning:</strong> Never share your private key with anyone. 
              Anyone with access to this key can control your wallet and funds.
            </p>
          </div>

          {showPrivateKey && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <code className="text-xs font-mono text-gray-700 break-all whitespace-pre-wrap flex-1">
                  {privateKey}
                </code>
                <button
                  onClick={() => handleCopy('privateKey', privateKey)}
                  className="ml-4 p-2 hover:bg-gray-200 rounded-lg transition-colors flex-shrink-0"
                >
                  {copied.privateKey ? (
                    <span className="text-green-600 text-sm">Copied!</span>
                  ) : (
                    <Copy className="w-5 h-5 text-gray-600" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* UTXOs */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Unspent Transaction Outputs (UTXOs)
          </h3>

          {utxos.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No UTXOs available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {utxos.map((utxo) => (
                <div key={utxo.utxo_id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">UTXO ID</p>
                      <code className="text-sm font-mono text-gray-900">
                        {shortenHash(utxo.utxo_id)}
                      </code>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="text-lg font-bold text-green-600">
                        {formatCurrency(utxo.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>TX: {shortenHash(utxo.tx_id)}</span>
                      <span className={`px-2 py-1 rounded ${
                        utxo.is_spent 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {utxo.is_spent ? 'Spent' : 'Unspent'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletProfile;