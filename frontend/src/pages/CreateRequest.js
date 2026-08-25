import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Api from '../utils/Api';
import toast from 'react-hot-toast';
import { CATEGORIES } from '../utils/helpers';

export default function CreateRequest() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', urgency: 'medium', budget: '',
  });


const handleSubmit = async (e) => {
  e.preventDefault();
  if (!form.title.trim()) return toast.error('Please enter a title');
  if (!form.description.trim()) return toast.error('Please enter a description');
  if (!form.category) return toast.error('Please select a category');
  
  setLoading(true);
  try {
    const res = await Api.post('/requests', {
      title: form.title,
      description: form.description,
      category: form.category,
      urgency: form.urgency,
      budget: form.budget ? parseFloat(form.budget) : 0,
    });
    toast.success('Request posted successfully!');
    navigate(`/requests/${res.data.request._id}`);
  } catch (err) {
    console.error('Full error:', err.response);
    toast.error(err.response?.data?.message || 'Failed to create request');
  } finally {
    setLoading(false);
  }
};



  const urgencies = [
    { value: 'low', label: '🟢 Low', desc: 'Can wait a few days' },
    { value: 'medium', label: '🟡 Medium', desc: 'Needs attention soon' },
    { value: 'high', label: '🟠 High', desc: 'Urgent - today' },
    { value: 'critical', label: '🔴 Critical', desc: 'System down!' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Post a Support Request</h1>
        <p className="text-gray-500 mt-1">Describe your issue and get matched with an expert</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., WiFi not connecting after Windows update"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={100}
              required
            />
            <p className="text-xs text-gray-400 mt-1">{form.title.length}/100 characters</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              className="input-field resize-none"
              rows={5}
              placeholder="Describe your issue in detail. What have you already tried? What error messages do you see?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            >
              <option value="">Select a category...</option>
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Urgency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level</label>
            <div className="grid grid-cols-2 gap-2">
              {urgencies.map(u => (
                <button
                  key={u.value}
                  type="button"
                  onClick={() => setForm({ ...form, urgency: u.value })}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${form.urgency === u.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <div className="font-medium text-sm">{u.label}</div>
                  <div className="text-xs text-gray-500">{u.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget (optional)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input
                type="number"
                className="input-field pl-7"
                placeholder="0"
                min="0"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">Leave blank for free/negotiable</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Posting...' : 'Post Request 🚀'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}