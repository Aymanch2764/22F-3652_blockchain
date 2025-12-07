import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Search, 
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Download
} from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const SystemLogs = () => {
  const [logs] = useState([
    {
      id: 1,
      type: 'success',
      action: 'Wallet Created',
      details: 'New wallet created successfully',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      ipAddress: '192.168.1.100'
    },
    {
      id: 2,
      type: 'info',
      action: 'Transaction Created',
      details: 'Transaction added to pending pool',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      ipAddress: '192.168.1.100'
    },
    {
      id: 3,
      type: 'success',
      action: 'Block Mined',
      details: 'Block #42 mined successfully with 5 transactions',
      timestamp: new Date(Date.now() - 10800000).toISOString(),
      ipAddress: '192.168.1.100'
    },
    {
      id: 4,
      type: 'warning',
      action: 'Signature Verification',
      details: 'Transaction signature verified with warnings',
      timestamp: new Date(Date.now() - 14400000).toISOString(),
      ipAddress: '192.168.1.100'
    },
    {
      id: 5,
      type: 'error',
      action: 'Transaction Failed',
      details: 'Insufficient balance for transaction',
      timestamp: new Date(Date.now() - 18000000).toISOString(),
      ipAddress: '192.168.1.100'
    },
    {
      id: 6,
      type: 'info',
      action: 'Zakat Calculation',
      details: 'Monthly Zakat calculated: $20.83',
      timestamp: new Date(Date.now() - 21600000).toISOString(),
      ipAddress: '192.168.1.100'
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || log.type === filterType;
    return matchesSearch && matchesType;
  });

  const getLogIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getLogColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'info':
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const handleExportLogs = () => {
    const data = {
      export_date: new Date().toISOString(),
      logs: filteredLogs
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-logs-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link to="/dashboard" className="mr-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">System Logs</h1>
              <p className="text-gray-600">Activity and event history</p>
            </div>
          </div>
          <button
            onClick={handleExportLogs}
            className="btn-secondary flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </button>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search logs..."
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
              <option value="all">All Types</option>
              <option value="success">Success</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="card">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Success</p>
                <p className="text-xl font-bold text-gray-900">
                  {logs.filter(l => l.type === 'success').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <Info className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Info</p>
                <p className="text-xl font-bold text-gray-900">
                  {logs.filter(l => l.type === 'info').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <AlertCircle className="w-8 h-8 text-yellow-600 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Warning</p>
                <p className="text-xl font-bold text-gray-900">
                  {logs.filter(l => l.type === 'warning').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <XCircle className="w-8 h-8 text-red-600 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Error</p>
                <p className="text-xl font-bold text-gray-900">
                  {logs.filter(l => l.type === 'error').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Logs List */}
        <div className="space-y-3">
          {filteredLogs.length === 0 ? (
            <div className="card text-center py-12">
              <Info className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Logs Found</h3>
              <p className="text-gray-500">
                {searchTerm || filterType !== 'all'
                  ? 'No logs match your filters'
                  : 'System logs will appear here'
                }
              </p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div 
                key={log.id}
                className={`card border ${getLogColor(log.type)}`}
              >
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    {getLogIcon(log.type)}
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{log.action}</h3>
                        <p className="text-sm text-gray-600 mt-1">{log.details}</p>
                      </div>
                      <span className={`ml-4 text-xs px-2 py-1 rounded uppercase font-medium ${
                        log.type === 'success' ? 'bg-green-100 text-green-700' :
                        log.type === 'error' ? 'bg-red-100 text-red-700' :
                        log.type === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {log.type}
                      </span>
                    </div>
                    <div className="flex items-center mt-3 text-xs text-gray-500 space-x-4">
                      <span>🕐 {formatDate(log.timestamp)}</span>
                      <span>🌐 {log.ipAddress}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Legend */}
        <div className="card mt-6 bg-gray-50">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Log Types</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              <span className="text-gray-700">Success - Operations completed</span>
            </div>
            <div className="flex items-center">
              <Info className="w-4 h-4 text-blue-600 mr-2" />
              <span className="text-gray-700">Info - General information</span>
            </div>
            <div className="flex items-center">
              <AlertCircle className="w-4 h-4 text-yellow-600 mr-2" />
              <span className="text-gray-700">Warning - Potential issues</span>
            </div>
            <div className="flex items-center">
              <XCircle className="w-4 h-4 text-red-600 mr-2" />
              <span className="text-gray-700">Error - Failed operations</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemLogs;