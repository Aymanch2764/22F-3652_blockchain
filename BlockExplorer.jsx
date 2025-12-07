import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Search, 
  Shield, 
  Clock, 
  Hash,
  CheckCircle,
  AlertCircle,
  Play
} from 'lucide-react';
import { getAllBlocks, validateBlockchain, mineBlock } from '../../services/api';
import { shortenHash, formatDate, getRelativeTime } from '../../utils/helpers';

const BlockExplorer = () => {
  const [blocks, setBlocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isValid, setIsValid] = useState(true);
  const [mining, setMining] = useState(false);

  const walletId = localStorage.getItem('wallet_id');

  useEffect(() => {
    fetchBlocks();
    validateChain();
  }, []);

  const fetchBlocks = async () => {
    try {
      setLoading(true);
      const response = await getAllBlocks();
      setBlocks(response.blocks || []);
    } catch (error) {
      console.error('Error fetching blocks:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateChain = async () => {
    try {
      const response = await validateBlockchain();
      setIsValid(response.is_valid);
    } catch (error) {
      console.error('Error validating blockchain:', error);
    }
  };

  const handleMine = async () => {
    setMining(true);
    try {
      await mineBlock(walletId);
      await fetchBlocks();
      await validateChain();
    } catch (error) {
      console.error('Error mining block:', error);
      alert(error.response?.data?.error || 'Mining failed');
    } finally {
      setMining(false);
    }
  };

  const filteredBlocks = blocks.filter(block =>
    block.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    block.index.toString().includes(searchTerm)
  );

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
            <h1 className="text-2xl font-bold text-gray-900">Block Explorer</h1>
          </div>
          <button
            onClick={handleMine}
            disabled={mining}
            className="btn-primary flex items-center disabled:opacity-50"
          >
            {mining ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Mining...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Mine Block
              </>
            )}
          </button>
        </div>

        {/* Stats & Search */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* Blockchain Status */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Chain Status</p>
                <p className={`text-lg font-bold ${isValid ? 'text-green-600' : 'text-red-600'}`}>
                  {isValid ? 'Valid' : 'Invalid'}
                </p>
              </div>
              {isValid ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <AlertCircle className="w-8 h-8 text-red-600" />
              )}
            </div>
          </div>

          {/* Total Blocks */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Blocks</p>
                <p className="text-2xl font-bold text-gray-900">{blocks.length}</p>
              </div>
              <Shield className="w-8 h-8 text-primary-600" />
            </div>
          </div>

          {/* Latest Block */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Latest Block</p>
                <p className="text-2xl font-bold text-gray-900">
                  #{blocks.length > 0 ? blocks[blocks.length - 1].index : 0}
                </p>
              </div>
              <Hash className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          {/* Search */}
          <div className="card">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search blocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
        </div>

        {/* Blocks List */}
        <div className="space-y-4">
          {filteredBlocks.length === 0 ? (
            <div className="card text-center py-12">
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Blocks Found</h3>
              <p className="text-gray-500">
                {searchTerm ? 'No blocks match your search' : 'The blockchain is empty'}
              </p>
            </div>
          ) : (
            filteredBlocks.reverse().map((block, idx) => (
              <Link 
                key={block.index} 
                to={`/block/${block.index}`}
                className="block"
              >
                <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between">
                    {/* Left Side */}
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                          <Shield className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            Block #{block.index}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {getRelativeTime(block.timestamp)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Block Hash</p>
                          <code className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">
                            {shortenHash(block.hash, 12)}
                          </code>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Previous Hash</p>
                          <code className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">
                            {shortenHash(block.previous_hash, 12)}
                          </code>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-sm">
                        <div className="flex items-center text-gray-600">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>Nonce: {block.nonce.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <Hash className="w-4 h-4 mr-1" />
                          <span>Difficulty: {'0'.repeat(block.difficulty)}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <span>{block.transactions.length} Transaction{block.transactions.length !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side - Validation Badge */}
                    <div className="ml-4">
                      {block.hash.startsWith('0'.repeat(block.difficulty)) ? (
                        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                          ✓ Valid
                        </div>
                      ) : (
                        <div className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                          ✗ Invalid
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Miner Info */}
                  {block.miner_wallet_id && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs text-gray-500">
                        Mined by: <code className="font-mono text-gray-900">{shortenHash(block.miner_wallet_id)}</code>
                      </p>
                    </div>
                  )}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BlockExplorer;