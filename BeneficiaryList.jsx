import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  UserPlus, 
  Send, 
  Trash2, 
  Edit2,
  Users
} from 'lucide-react';
import { shortenWalletId, isValidWalletId } from '../../utils/helpers';

const BeneficiaryList = () => {
  const [beneficiaries, setBeneficiaries] = useState([
    { id: 1, name: 'John Doe', walletId: 'W1A2B3C4D5E6F7G8', note: 'Business partner' },
    { id: 2, name: 'Jane Smith', walletId: 'W9Z8Y7X6W5V4U3T2', note: 'Friend' },
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    walletId: '',
    note: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.walletId.trim()) {
      newErrors.walletId = 'Wallet ID is required';
    } else if (!isValidWalletId(formData.walletId)) {
      newErrors.walletId = 'Invalid wallet ID format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (editingId) {
      // Update existing beneficiary
      setBeneficiaries(beneficiaries.map(b => 
        b.id === editingId 
          ? { ...b, ...formData }
          : b
      ));
    } else {
      // Add new beneficiary
      const newBeneficiary = {
        id: Date.now(),
        ...formData,
      };
      setBeneficiaries([...beneficiaries, newBeneficiary]);
    }

    // Reset form
    setFormData({ name: '', walletId: '', note: '' });
    setEditingId(null);
    setShowAddModal(false);
  };

  const handleEdit = (beneficiary) => {
    setFormData({
      name: beneficiary.name,
      walletId: beneficiary.walletId,
      note: beneficiary.note,
    });
    setEditingId(beneficiary.id);
    setShowAddModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to remove this beneficiary?')) {
      setBeneficiaries(beneficiaries.filter(b => b.id !== id));
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', walletId: '', note: '' });
    setEditingId(null);
    setShowAddModal(false);
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link to="/dashboard" className="mr-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Beneficiaries</h1>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Beneficiary
          </button>
        </div>

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {editingId ? 'Edit Beneficiary' : 'Add Beneficiary'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label className="label">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                    placeholder="Enter name"
                  />
                  {errors.name && (
                    <p className="text-red-600 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Wallet ID */}
                <div>
                  <label className="label">Wallet ID</label>
                  <input
                    type="text"
                    name="walletId"
                    value={formData.walletId}
                    onChange={handleChange}
                    className={`input-field ${errors.walletId ? 'border-red-500' : ''}`}
                    placeholder="W1A2B3C4D5E6F7G8"
                  />
                  {errors.walletId && (
                    <p className="text-red-600 text-sm mt-1">{errors.walletId}</p>
                  )}
                </div>

                {/* Note */}
                <div>
                  <label className="label">Note (Optional)</label>
                  <input
                    type="text"
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Add a note..."
                  />
                </div>

                {/* Buttons */}
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary"
                  >
                    {editingId ? 'Update' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Beneficiaries List */}
        <div className="card">
          {beneficiaries.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Beneficiaries</h3>
              <p className="text-gray-500 mb-4">Add beneficiaries for quick transfers</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary inline-flex items-center"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Add Your First Beneficiary
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {beneficiaries.map((beneficiary) => (
                <div 
                  key={beneficiary.id}
                  className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                        <span className="text-lg font-bold text-primary-600">
                          {beneficiary.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{beneficiary.name}</h3>
                        <code className="text-sm font-mono text-gray-600">
                          {shortenWalletId(beneficiary.walletId)}
                        </code>
                        {beneficiary.note && (
                          <p className="text-sm text-gray-500 mt-1">{beneficiary.note}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Link
                        to="/send"
                        state={{ receiverWalletId: beneficiary.walletId }}
                        className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
                        title="Send Money"
                      >
                        <Send className="w-5 h-5 text-primary-600" />
                      </Link>
                      <button
                        onClick={() => handleEdit(beneficiary)}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-5 h-5 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(beneficiary.id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5 text-red-600" />
                      </button>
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

export default BeneficiaryList;