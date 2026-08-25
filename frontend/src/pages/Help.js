import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Api from '../utils/Api';
import toast from 'react-hot-toast';
import { Avatar } from '../utils/helpers';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    skills: user?.skills?.join(', ') || '',
    hourlyRate: user?.hourlyRate || '',
    availability: user?.availability || 'available',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        name: form.name,
        bio: form.bio,
        location: form.location,
      };
      if (user.role === 'expert') {
        data.skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
        data.hourlyRate = parseFloat(form.hourlyRate) || 0;
        data.availability = form.availability;
      }
      const res = await Api.put('/users/profile', data);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      {/* Avatar section */}
      <div className="card mb-6 flex items-center gap-4">
        <Avatar name={user?.name} avatar={user?.avatar} size="xl" />
        <div>
          <p className="font-semibold text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
          {user?.role === 'expert' && (
            <div className="flex items-center gap-1 mt-1">
              <span className="text-yellow-400">⭐</span>
              <span className="text-sm font-medium">{user?.rating?.toFixed(1) || '0.0'}</span>
              <span className="text-xs text-gray-400">({user?.totalReviews || 0} reviews)</span>
            </div>
          )}
        </div>
      </div>

      {/* Edit form */}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Edit Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" className="input-field" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input type="text" className="input-field" placeholder="City, Country" value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea className="input-field resize-none" rows={4} placeholder="Tell us about yourself..."
              value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>

          {user?.role === 'expert' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma-separated)</label>
                <input type="text" className="input-field" placeholder="Networking, Linux, Windows..."
                  value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hourly Rate ($)</label>
                <input type="number" className="input-field" min="0" placeholder="0"
                  value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                <select className="input-field" value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                  <option value="available">🟢 Available</option>
                  <option value="busy">🟡 Busy</option>
                  <option value="offline">⚫ Offline</option>
                </select>
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}