import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const walletId = localStorage.getItem('wallet_id');
    if (walletId) {
      config.headers['X-Wallet-ID'] = walletId;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== WALLET APIs ====================

export const createWallet = async (userId) => {
  const response = await api.post('/api/wallet/create', { user_id: userId });
  return response.data;
};

export const getBalance = async (walletId) => {
  const response = await api.get(`/api/wallet/${walletId}/balance`);
  return response.data;
};

export const getWalletDetails = async (walletId) => {
  const response = await api.get(`/api/wallet/${walletId}`);
  return response.data;
};

export const getUTXOs = async (walletId) => {
  const response = await api.get(`/api/wallet/${walletId}/utxos`);
  return response.data;
};

// ==================== TRANSACTION APIs ====================

export const createTransaction = async (transactionData) => {
  const response = await api.post('/api/transaction/create', transactionData);
  return response.data;
};

export const getTransaction = async (txId) => {
  const response = await api.get(`/api/transaction/${txId}`);
  return response.data;
};

export const getTransactionHistory = async (walletId) => {
  const response = await api.get(`/api/transaction/history/${walletId}`);
  return response.data;
};

export const getPendingTransactions = async () => {
  const response = await api.get('/api/transaction/pending');
  return response.data;
};

// ==================== BLOCKCHAIN APIs ====================

export const mineBlock = async (minerWalletId) => {
  const response = await api.post('/api/blockchain/mine', {
    miner_wallet_id: minerWalletId,
  });
  return response.data;
};

export const getAllBlocks = async () => {
  const response = await api.get('/api/blockchain/blocks');
  return response.data;
};

export const getBlockByIndex = async (index) => {
  const response = await api.get(`/api/blockchain/block/${index}`);
  return response.data;
};

export const validateBlockchain = async () => {
  const response = await api.get('/api/blockchain/validate');
  return response.data;
};

export const getBlockchainStats = async () => {
  const response = await api.get('/api/blockchain/stats');
  return response.data;
};

// ==================== ZAKAT APIs ====================

export const getZakatHistory = async (walletId) => {
  const response = await api.get(`/api/zakat/history/${walletId}`);
  return response.data;
};

export const calculateZakat = async (walletId) => {
  const response = await api.get(`/api/zakat/calculate/${walletId}`);
  return response.data;
};

// ==================== HEALTH CHECK ====================

export const healthCheck = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;