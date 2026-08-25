import React, { useEffect, useState, useCallback } from 'react';
import Api from '../../utils/Api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Avatar, timeAgo } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', role: '' });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.role) params.role = filters.role;
      const res = await Api.get('/admin/users', { params });
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleActive = async (userId) => {
    try {
      const res = await Api.put(`/admin/users/${userId}/toggle-active`);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: res.data.user.isActive } : u));
      toast.success(res.data.message);
    } catch { toast.error('Failed'); }
  };

  const verifyExpert = async (userId) => {
    try {
      const res = await Api.put(`/admin/users/${userId}/verify`);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isVerified: res.data.user.isVerified } : u));
      toast.success(res.data.message);
    } catch { toast.error('Failed'); }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await Api.delete(`/admin/users/${userId}`);
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast.success('User deleted');
    } catch { toast.error('Failed'); }
  };

  const rolePill = {
    client:  { bg: 'rgba(14,165,233,0.12)',  color: 'var(--accent)' },
    expert:  { bg: 'rgba(52,211,153,0.12)',  color: '#34d399' },
    admin:   { bg: 'rgba(255,77,109,0.12)',  color: 'var(--danger)' },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 animate-fade-up">
        <h1 className="heading text-3xl text-white">User Management</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {users.length} users found
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl p-4 mb-6 flex gap-3 flex-wrap animate-fade-up"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <input type="text" className="input-field flex-1 min-w-48"
          placeholder="🔍  Search by name or email..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && fetchUsers()} />
        <select className="input-field w-44" value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
          <option value="">All Roles</option>
          <option value="client">Clients</option>
          <option value="expert">Experts</option>
        </select>
        <button onClick={fetchUsers} className="btn-primary">Search</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="rounded-2xl overflow-hidden animate-fade-up"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface2)' }}>
                  {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u._id}
                    style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(14,165,233,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} avatar={u.avatar} size="sm" />
                        <div>
                          <p className="font-medium text-white text-sm">{u.name}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge text-xs px-2.5 py-1 rounded-lg capitalize font-medium"
                        style={{ background: rolePill[u.role]?.bg || 'var(--surface2)', color: rolePill[u.role]?.color || 'var(--text-muted)' }}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-col gap-1">
                        <span className="badge text-xs px-2 py-0.5 rounded-md"
                          style={{ background: u.isActive ? 'rgba(52,211,153,0.12)' : 'rgba(255,77,109,0.12)', color: u.isActive ? '#34d399' : 'var(--danger)' }}>
                          {u.isActive ? '● Active' : '● Inactive'}
                        </span>
                        {u.role === 'expert' && (
                          <span className="badge text-xs px-2 py-0.5 rounded-md"
                            style={{ background: u.isVerified ? 'rgba(14,165,233,0.12)' : 'var(--surface2)', color: u.isVerified ? 'var(--accent)' : 'var(--text-dim)' }}>
                            {u.isVerified ? '✓ Verified' : '○ Unverified'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {timeAgo(u.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => toggleActive(u._id)}
                          className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                          style={{ background: u.isActive ? 'rgba(255,77,109,0.1)' : 'rgba(52,211,153,0.1)', color: u.isActive ? 'var(--danger)' : '#34d399', border: `1px solid ${u.isActive ? 'rgba(255,77,109,0.2)' : 'rgba(52,211,153,0.2)'}` }}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        {u.role === 'expert' && (
                          <button onClick={() => verifyExpert(u._id)}
                            className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                            style={{ background: 'rgba(14,165,233,0.1)', color: 'var(--accent)', border: '1px solid rgba(14,165,233,0.2)' }}>
                            {u.isVerified ? 'Unverify' : 'Verify'}
                          </button>
                        )}
                        <button onClick={() => deleteUser(u._id)}
                          className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                          style={{ background: 'rgba(255,77,109,0.08)', color: 'var(--danger)', border: '1px solid rgba(255,77,109,0.15)' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-16">
                <p className="text-3xl mb-3">🔍</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No users found</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}




