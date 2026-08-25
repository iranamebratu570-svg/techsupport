import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Api from '../utils/Api';
import LoadingSpinner from '../components/LoadingSpinner';
import RatingModal from '../components/RatingModal';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';

const urgencyColor = { low: '#34d399', medium: '#ffb347', high: '#ff9a3c', critical: '#ff4d6d' };
const statusColor  = { pending: '#ffb347', accepted: 'var(--accent)', 'in-progress': '#a78bfa', completed: '#34d399', cancelled: 'var(--text-dim)' };

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [ratingRequest, setRatingRequest] = useState(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab !== 'all') params.status = activeTab;
      const res = await Api.get('/requests', { params });
      setRequests(res.data.requests || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [activeTab]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleComplete = async (requestId) => {
    try {
      await Api.put(`/requests/${requestId}/complete`);
      toast.success('Marked as completed!');
      fetchRequests();
    } catch { toast.error('Failed to update status'); }
  };

  const tabs = user?.role === 'client'
    ? [{ value: 'all', label: 'All' }, { value: 'pending', label: 'Pending' }, { value: 'accepted', label: 'Accepted' }, { value: 'in-progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' }]
    : [{ value: 'all', label: 'All' }, { value: 'accepted', label: 'Accepted' }, { value: 'in-progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' }];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-up">
        <div>
          <h1 className="heading text-3xl text-white">
            {user?.role === 'expert' ? 'My Work' : 'My Requests'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {requests.length} request{requests.length !== 1 ? 's' : ''}
          </p>
        </div>
        {user?.role === 'client' && (
          <Link to="/create-request" className="btn-primary">+ New Request</Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl mb-8 overflow-x-auto animate-fade-up"
        style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
        {tabs.map(tab => (
          <button key={tab.value} onClick={() => setActiveTab(tab.value)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0"
            style={{
              background: activeTab === tab.value ? 'var(--accent)' : 'transparent',
              color: activeTab === tab.value ? 'white' : 'var(--text-muted)',
              boxShadow: activeTab === tab.value ? '0 0 16px rgba(14,165,233,0.3)' : 'none',
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl p-16 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-5xl mb-4">📭</p>
          <h3 className="heading text-xl text-white mb-2">No requests found</h3>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            {activeTab !== 'all' ? `No ${activeTab} requests` : 'Nothing here yet'}
          </p>
          {user?.role === 'client' && (
            <Link to="/create-request" className="btn-primary">Post Your First Request</Link>
          )}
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
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className="badge text-xs px-2.5 py-1 rounded-lg font-medium"
                          style={{ background: `${statusColor[request.status]}18`, color: statusColor[request.status] }}>
                          {request.status}
                        </span>
                        <span className="badge text-xs px-2 py-0.5 rounded-md capitalize"
                          style={{ background: 'var(--surface2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                          {request.category}
                        </span>
                        <span className="badge text-xs px-2 py-0.5 rounded-md capitalize"
                          style={{ background: `${urgencyColor[request.urgency]}15`, color: urgencyColor[request.urgency] }}>
                          {request.urgency}
                        </span>
                      </div>
                      <Link to={`/requests/${request._id}`}
                        className="font-semibold text-white text-sm hover:underline block truncate"
                        style={{ textDecorationColor: 'var(--accent)' }}>
                        {request.title}
                      </Link>
                      <p className="text-xs mt-1 line-clamp-1" style={{ color: 'var(--text-muted)' }}>
                        {request.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3"
                    style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2">
                      {request.clientId && (
                        <>
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                            style={{ background: 'linear-gradient(135deg, var(--accent), #38bdf8)' }}>
                            {request.clientId.name?.[0]}
                          </div>
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {request.clientId.name} · {timeAgo(request.createdAt)}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {user?.role === 'expert' && request.status === 'accepted' && String(request.expertId?._id) === user._id && (
                        <button onClick={() => handleComplete(request._id)}
                          className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                          style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }}>
                          ✓ Mark Complete
                        </button>
                      )}
                      {user?.role === 'client' && request.status === 'completed' && !request.isRated && (
                        <button onClick={() => setRatingRequest(request)}
                          className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                          style={{ background: 'rgba(255,179,71,0.12)', color: '#ffb347', border: '1px solid rgba(255,179,71,0.25)' }}>
                          ⭐ Rate Expert
                        </button>
                      )}
                      <Link to={`/requests/${request._id}`}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={{ background: 'rgba(14,165,233,0.1)', color: 'var(--accent)', border: '1px solid rgba(14,165,233,0.2)' }}>
                        View →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {ratingRequest && (
        <RatingModal request={ratingRequest} onClose={() => setRatingRequest(null)} onRated={fetchRequests} />
      )}
    </div>
  );
}






