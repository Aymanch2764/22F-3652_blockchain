import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Shield, 
  Hash, 
  Clock, 
  CheckCircle,
  Copy,
  ChevronRight
} from 'lucide-react';
import { getBlockByIndex } from '../../services/api';
import { 
  shortenHash, 
  formatDate, 
  formatCurrency, 
  copyToClipboard 
} from '../../utils/helpers';

const BlockDetails = () => {
  const { index } = useParams();
  const navigate = useNavigate();
  const [block, setBlock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState({
    hash: false,
    previousHash: false,
  });

  useEffect(() => {
    fetchBlock();
  }, [index]);

  const fetchBlock = async () => {
    try {
      setLoading(true);
      const response = await getBlockByIndex(index);
      setBlock(response);
    } catch (error) {
      console.error('Error fetching block:', error);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!block) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Block Not Found</h2>
          <p className="text-gray-600 mb-4">The requested block does not exist</p>
          <Link to="/explorer" className="btn-primary">
            Back to Explorer
          </Link>
        </div>
      </div>
    );
  }

  const isValid = block.hash.startsWith('0'.repeat(block.difficulty));

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link to="/explorer" className="mr-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Block #{block.index}</h1>
              <p className="text-gray-600">{formatDate(block.timestamp)}</p>
            </div>
          </div>
          <div className={`px-4 py-2 rounded-full ${
            isValid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {isValid ? (
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                <span className="font-medium">Valid Block</span>
              </div>
            ) : (
              <span className="font-medium">Invalid Block</span>
            )}
          </div>
        </div>

        {/* Block Information */}
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Block Information</h2>
          
          <div className="space-y-4">
            {/* Block Hash */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Block Hash</label>
                <button
                  onClick={() => handleCopy('hash', block.hash)}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
                >
                  {copied.hash ? 'Copied!' : <><Copy className="w-4 h-4 mr-1" /> Copy</>}
                </button>
              </div>
              <code className="block w-full bg-gray-50 px-4 py-3 rounded-lg text-sm font-mono break-all">
                {block.hash}
              </code>
            </div>

            {/* Previous Hash */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Previous Hash</label>
                <button
                  onClick={() => handleCopy('previousHash', block.previous_hash)}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
                >
                  {copied.previousHash ? 'Copied!' : <><Copy className="w-4 h-4 mr-1" /> Copy</>}
                </button>
              </div>
              <div className="flex items-center">
                <code className="flex-1 bg-gray-50 px-4 py-3 rounded-lg text-sm font-mono break-all">
                  {block.previous_hash}
                </code>
                {block.index > 0 && (
                  <button
                    onClick={() => navigate(`/block/${block.index - 1}`)}
                    className="ml-2 p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            {/* Grid Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Nonce</p>
                <p className="text-lg font-bold text-gray-900">{block.nonce.toLocaleString()}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Difficulty</p>
                <p className="text-lg font-bold text-gray-900">{'0'.repeat(block.difficulty)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Transactions</p>
                <p className="text-lg font-bold text-gray-900">{block.transactions.length}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Block Size</p>
                <p className="text-lg font-bold text-gray-900">
                  {(JSON.stringify(block).length / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>

            {/* Miner */}
            {block.miner_wallet_id && (
              <div className="pt-4 border-t border-gray-200">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Mined By</label>
                <code className="block bg-gray-50 px-4 py-3 rounded-lg text-sm font-mono">
                  {block.miner_wallet_id}
                </code>
              </div>
            )}
          </div>
        </div>

        {/* Transactions */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Transactions ({block.transactions.length})
          </h2>

          {block.transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No transactions in this block
            </div>
          ) : (
            <div className="space-y-3">
              {block.transactions.map((tx, idx) => (
                <div key={tx.tx_id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 mr-2">
                          Transaction #{idx + 1}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          tx.tx_type === 'transfer' ? 'bg-blue-100 text-blue-700' :
                          tx.tx_type === 'zakat_deduction' ? 'bg-purple-100 text-purple-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {tx.tx_type?.replace('_', ' ')}
                        </span>
                      </div>
                      <code className="text-xs font-mono text-gray-600">
                        {shortenHash(tx.tx_id, 16)}
                      </code>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(tx.amount)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">From</p>
                      <code className="text-xs font-mono text-gray-900 bg-white px-2 py-1 rounded">
                        {shortenHash(tx.sender_wallet_id)}
                      </code>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">To</p>
                      <code className="text-xs font-mono text-gray-900 bg-white px-2 py-1 rounded">
                        {shortenHash(tx.receiver_wallet_id)}
                      </code>
                    </div>
                  </div>

                  {tx.note && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600 italic">"{tx.note}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          {block.index > 0 ? (
            <button
              onClick={() => navigate(`/block/${block.index - 1}`)}
              className="btn-secondary"
            >
              ← Previous Block
            </button>
          ) : (
            <div></div>
          )}
          <button
            onClick={() => navigate(`/block/${block.index + 1}`)}
            className="btn-secondary"
          >
            Next Block →
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlockDetails;