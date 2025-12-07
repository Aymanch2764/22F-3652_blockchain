// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format date
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

// Shorten hash
export const shortenHash = (hash, length = 8) => {
  if (!hash) return '';
  if (hash.length <= length * 2) return hash;
  return `${hash.slice(0, length)}...${hash.slice(-length)}`;
};

// Shorten wallet ID
export const shortenWalletId = (walletId) => {
  if (!walletId) return '';
  if (walletId.length <= 16) return walletId;
  return `${walletId.slice(0, 8)}...${walletId.slice(-4)}`;
};

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
};

// Validate wallet ID format
export const isValidWalletId = (walletId) => {
  return /^W[A-F0-9]{16}$/i.test(walletId);
};

// Validate amount
export const isValidAmount = (amount) => {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0;
};

// Calculate transaction fee (placeholder)
export const calculateTransactionFee = (amount) => {
  return amount * 0.001; // 0.1% fee
};

// Get transaction status color
export const getStatusColor = (status) => {
  const colors = {
    pending: 'text-yellow-600 bg-yellow-100',
    mined: 'text-green-600 bg-green-100',
    failed: 'text-red-600 bg-red-100',
  };
  return colors[status] || 'text-gray-600 bg-gray-100';
};

// Get transaction type icon
export const getTransactionTypeIcon = (type) => {
  const icons = {
    transfer: '💸',
    zakat_deduction: '📿',
    mining_reward: '⛏️',
  };
  return icons[type] || '📝';
};

// Format blockchain difficulty
export const formatDifficulty = (difficulty) => {
  return '0'.repeat(difficulty);
};

// Calculate mining time estimate
export const estimateMiningTime = (difficulty) => {
  // Rough estimate: difficulty 4 = ~2-5 seconds
  const baseTime = 3; // seconds
  return Math.pow(16, difficulty - 3) * baseTime;
};

// Validate private key format
export const isValidPrivateKey = (key) => {
  return key.includes('BEGIN PRIVATE KEY') && key.includes('END PRIVATE KEY');
};

// Format large numbers
export const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Get relative time
export const getRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return formatDate(dateString);
};

// Generate random color for avatar
export const generateAvatarColor = (id) => {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
  ];
  const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[index % colors.length];
};

// -------------------- Crypto helpers (WebCrypto) --------------------
// Convert PEM (PKCS8 or SPKI) to ArrayBuffer
const pemToArrayBuffer = (pem) => {
  const b64 = pem
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s+/g, '');
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

// Import a PKCS8 private key (PEM) for RSASSA-PKCS1-v1_5 SHA-256
export const importPrivateKey = async (pkcs8Pem) => {
  const keyBuf = pemToArrayBuffer(pkcs8Pem);
  return await window.crypto.subtle.importKey(
    'pkcs8',
    keyBuf,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );
};

// Sign a UTF-8 string message with a PEM private key, return base64 signature
export const signMessageWithPrivatePem = async (pkcs8Pem, message) => {
  try {
    const key = await importPrivateKey(pkcs8Pem);
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const sig = await window.crypto.subtle.sign(
      {
        name: 'RSASSA-PKCS1-v1_5',
      },
      key,
      data
    );
    // convert ArrayBuffer to base64
    const sigBytes = new Uint8Array(sig);
    let binary = '';
    for (let i = 0; i < sigBytes.byteLength; i++) {
      binary += String.fromCharCode(sigBytes[i]);
    }
    return btoa(binary);
  } catch (err) {
    console.error('signMessageWithPrivatePem error', err);
    throw err;
  }
};
