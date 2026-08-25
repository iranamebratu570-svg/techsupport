import React, { useEffect, useState, useCallback } from 'react';
import Api from '../utils/Api';
import LoadingSpinner from '../components/LoadingSpinner';
import { CATEGORIES, timeAgo } from '../utils/helpers';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const urgencyColor = { low: '#34d399', medium: '#ffb347', high: '#ff9a3c', critical: '#ff4d6d' };

export default function OpenRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', urgency: '', search: '' });

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = { status: 'pending', ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
      const res = await Api.get('/requests', { params });
      setRequests(res.data.requests || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleAccept = async (requestId) => {
    try {
      await Api.put(`/requests/${requestId}/accept`);
      toast.success('Request accepted! Go to My Work to start.');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="heading text-3xl text-white">Open Requests</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Browse and accept client support requests
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl p-4 mb-6 flex gap-3 flex-wrap animate-fade-up"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <input type="text" className="input-field flex-1 min-w-40"
          placeholder="🔍  Search requests..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && fetchRequests()} />
        <select className="input-field w-44" value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select className="input-field w-36" value={filters.urgency}
          onChange={(e) => setFilters({ ...filters, urgency: e.target.value })}>
          <option value="">Any Urgency</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <button onClick={fetchRequests} className="btn-primary">Filter</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl p-16 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-5xl mb-4">🎉</p>
          <h3 className="heading text-xl text-white mb-2">No open requests</h3>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Check back soon!</p>
        </div>
      ) : (
        <div className="space-y-3 stagger">
          {requests.map((request, i) => (
            <div key={request._id}
              className="rounded-2xl p-5 animate-fade-up transition-all duration-200"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(14,165,233,0.3)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div className="flex items-start gap-4">
                <div className="w-1 self-stretch rounded-full flex-shrink-0"
                  style={{ background: urgencyColor[request.urgency], minHeight: '50px' }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="badge text-xs px-2 py-0.5 rounded-md capitalize"
                      style={{ background: `${urgencyColor[request.urgency]}15`, color: urgencyColor[request.urgency] }}>
                      {request.urgency}
                    </span>
                    <span className="badge text-xs px-2 py-0.5 rounded-md capitalize"
                      style={{ background: 'var(--surface2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                      {request.category}
                    </span>
                    {request.budget > 0 && (
                      <span className="badge text-xs px-2 py-0.5 rounded-md"
                        style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399' }}>
                        ${request.budget}
                      </span>
                    )}
                  </div>

                  <Link to={`/requests/${request._id}`}
                    className="font-semibold text-white text-sm block truncate hover:underline"
                    style={{ textDecorationColor: 'var(--accent)' }}>
                    {request.title}
                  </Link>
                  <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                    {request.description}
                  </p>

                  <div className="flex items-center justify-between mt-4 pt-3"
                    style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                        style={{ background: 'linear-gradient(135deg, var(--accent), #38bdf8)' }}>
                        {request.clientId?.name?.[0]}
                      </div>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {request.clientId?.name} · {timeAgo(request.createdAt)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/requests/${request._id}`}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={{ background: 'var(--surface2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                        View
                      </Link>
                      <button onClick={() => handleAccept(request._id)}
                        className="text-xs px-4 py-1.5 rounded-lg font-medium transition-all btn-primary">
                        Accept →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}







