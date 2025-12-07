import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { createTransaction } from '../../services/api';
import { isValidWalletId, isValidAmount, formatCurrency, signMessageWithPrivatePem } from '../../utils/helpers';

const SendMoney = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    receiverWalletId: '',
    amount: '',
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [txId, setTxId] = useState('');

  const senderWalletId = localStorage.getItem('wallet_id');
  const privateKey = localStorage.getItem('private_key');
  const publicKey = localStorage.getItem('public_key');

  const validateForm = () => {
    const newErrors = {};

    if (!formData.receiverWalletId) {
      newErrors.receiverWalletId = 'Receiver wallet ID is required';
    } else if (!isValidWalletId(formData.receiverWalletId)) {
      newErrors.receiverWalletId = 'Invalid wallet ID format';
    } else if (formData.receiverWalletId === senderWalletId) {
      newErrors.receiverWalletId = 'Cannot send to your own wallet';
    }

    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (!isValidAmount(formData.amount)) {
      newErrors.amount = 'Invalid amount';
    } else if (parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Build signable payload according to spec: senderID + receiverID + amount + timestamp + note
      const timestamp = new Date().toISOString();
      const signable = `${senderWalletId}|${formData.receiverWalletId}|${parseFloat(formData.amount)}|${timestamp}|${formData.note || ''}`;

      // Sign locally with user's private key (do NOT send private key to backend)
      const signature = await signMessageWithPrivatePem(privateKey, signable);

      const response = await createTransaction({
        sender_wallet_id: senderWalletId,
        receiver_wallet_id: formData.receiverWalletId,
        amount: parseFloat(formData.amount),
        note: formData.note || null,
        timestamp,
        signature,
        sender_public_key: publicKey,
      });

      setTxId(response.tx_id);
      setSuccess(true);

      // Reset form
      setTimeout(() => {
        navigate('/transactions');
      }, 3000);
    } catch (error) {
      setErrors({
        submit: error.response?.data?.error || 'Transaction failed. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="card text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Transaction Sent!</h2>
            <p className="text-gray-600 mb-4">
              Your transaction has been added to the pending pool
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-1">Transaction ID</p>
              <code className="text-sm font-mono text-gray-900 break-all">{txId}</code>
            </div>
            <div className="space-y-2">
              <Link to="/transactions" className="block w-full btn-primary text-center">
                View Transactions
              </Link>
              <Link to="/dashboard" className="block w-full btn-secondary text-center">
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-6">
          <Link to="/dashboard" className="mr-4 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Send Money</h1>
        </div>

        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Important Information</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Transactions are irreversible once mined</li>
                <li>Your transaction will be added to the pending pool</li>
                <li>Mining required to confirm the transaction</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Send Form */}
        <div className="card">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <Send className="w-6 h-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-bold text-gray-900">Transfer Details</h2>
              <p className="text-gray-600 text-sm">From: {senderWalletId?.slice(0, 16)}...</p>
            </div>
          </div>

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 text-sm">{errors.submit}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Receiver Wallet ID */}
            <div>
              <label className="label">Receiver Wallet ID</label>
              <input
                type="text"
                name="receiverWalletId"
                value={formData.receiverWalletId}
                onChange={handleChange}
                className={`input-field ${errors.receiverWalletId ? 'border-red-500' : ''}`}
                placeholder="W1A2B3C4D5E6F7G8"
                disabled={loading}
              />
              {errors.receiverWalletId && (
                <p className="text-red-600 text-sm mt-1">{errors.receiverWalletId}</p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="label">Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  $
                </span>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  className={`input-field pl-8 ${errors.amount ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  disabled={loading}
                />
              </div>
              {errors.amount && (
                <p className="text-red-600 text-sm mt-1">{errors.amount}</p>
              )}
            </div>

            {/* Note */}
            <div>
              <label className="label">Note (Optional)</label>
              <textarea
                name="note"
                value={formData.note}
                onChange={handleChange}
                className="input-field"
                placeholder="Add a message..."
                rows="3"
                disabled={loading}
              />
            </div>

            {/* Transaction Summary */}
            {formData.amount && isValidAmount(formData.amount) && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Transaction Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(parseFloat(formData.amount))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction Fee:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(parseFloat(formData.amount) * 0.001)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="font-medium text-gray-900">Total:</span>
                    <span className="font-bold text-gray-900">
                      {formatCurrency(parseFloat(formData.amount) * 1.001)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Send className="w-5 h-5 mr-2" />
                  Send Transaction
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SendMoney;