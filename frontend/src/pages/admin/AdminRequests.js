import React, { useEffect, useState } from 'react';
import Api from '../../utils/Api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { timeAgo } from '../../utils/helpers';
import { Link } from 'react-router-dom';

const urgencyColor = { low: '#34d399', medium: '#ffb347', high: '#ff9a3c', critical: 'var(--danger)' };
const statusColor  = { pending: '#ffb347', accepted: 'var(--accent)', 'in-progress': '#a78bfa', completed: '#34d399', cancelled: 'var(--text-dim)' };

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await Api.get('/admin/requests');
        setRequests(res.data.requests || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 animate-fade-up">
        <h1 className="heading text-3xl text-white">All Requests</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {requests.length} total requests
        </p>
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
                  {['Title', 'Client', 'Expert', 'Status', 'Urgency', 'Posted'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requests.map((r, i) => (
                  <tr key={r._id}
                    style={{ borderBottom: '1px solid var(--border)', background: 'transparent' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(14,165,233,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-5 py-3">
                      <Link to={`/requests/${r._id}`}
                        className="font-medium text-white hover:underline block truncate max-w-52"
                        style={{ color: 'var(--accent)' }}>
                        {r.title}
                      </Link>
                      <span className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                        {r.category}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                      {r.clientId?.name || '—'}
                    </td>
                    <td className="px-5 py-3 text-sm" style={{ color: r.expertId ? 'var(--text)' : 'var(--text-dim)' }}>
                      {r.expertId?.name || 'Unassigned'}
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge text-xs px-2.5 py-1 rounded-lg font-medium"
                        style={{ background: `${statusColor[r.status]}18`, color: statusColor[r.status] }}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge text-xs px-2.5 py-1 rounded-lg font-medium capitalize"
                        style={{ background: `${urgencyColor[r.urgency]}18`, color: urgencyColor[r.urgency] }}>
                        {r.urgency}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {timeAgo(r.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {requests.length === 0 && (
              <div className="text-center py-16">
                <p className="text-3xl mb-3">📭</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No requests found</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}





