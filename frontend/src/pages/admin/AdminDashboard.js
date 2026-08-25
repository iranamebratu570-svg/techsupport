import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Api from '../../utils/Api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAnn, setNewAnn] = useState({ title: '', content: '' });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [statsRes, annRes] = await Promise.all([
          Api.get('/admin/stats'),
          Api.get('/admin/announcements'),
        ]);
        setStats(statsRes.data);
        setAnnouncements(annRes.data.announcements || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const postAnnouncement = async (e) => {
    e.preventDefault();
    if (!newAnn.title || !newAnn.content) return;
    setPosting(true);
    try {
      const res = await Api.post('/admin/announcements', newAnn);
      setAnnouncements(prev => [res.data.announcement, ...prev]);
      setNewAnn({ title: '', content: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setPosting(false);
    }
  };

  const deleteAnn = async (id) => {
    try {
      await Api.delete(`/admin/announcements/${id}`);
      setAnnouncements(prev => prev.filter(a => a._id !== id));
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: '👥', color: 'var(--accent)', bg: 'rgba(14,165,233,0.1)', border: 'rgba(14,165,233,0.2)' },
    { label: 'Clients', value: stats?.totalClients || 0, icon: '🙋', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.2)' },
    { label: 'Experts', value: stats?.totalExperts || 0, icon: '🛠️', color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.2)' },
    { label: 'Total Requests', value: stats?.totalRequests || 0, icon: '📋', color: '#ffb347', bg: 'rgba(255,179,71,0.1)', border: 'rgba(255,179,71,0.2)' },
    { label: 'Completed', value: stats?.completedRequests || 0, icon: '✅', color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.2)' },
    { label: 'Pending', value: stats?.pendingRequests || 0, icon: '⏳', color: '#ffb347', bg: 'rgba(255,179,71,0.1)', border: 'rgba(255,179,71,0.2)' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.25)' }}>
            ⚙️
          </div>
          <div>
            <h1 className="heading text-3xl text-white">Admin Dashboard</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Platform overview and management
            </p>
          </div>
        </div>
      </div>

      {/* Quick nav */}
      <div className="flex gap-3 mb-8 animate-fade-up">
        <Link to="/admin/users" className="btn-primary text-sm">
          👥 Manage Users
        </Link>
        <Link to="/admin/requests" className="btn-secondary text-sm">
          📋 View Requests
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8 stagger">
        {statCards.map((card, i) => (
          <div key={i}
            className="rounded-2xl p-5 text-center animate-fade-up transition-all duration-200 hover:-translate-y-1"
            style={{ background: card.bg, border: `1px solid ${card.border}` }}>
            <div className="text-2xl mb-2">{card.icon}</div>
            <div className="heading text-3xl mb-1" style={{ color: card.color }}>
              {card.value}
            </div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="mb-8" style={{ borderTop: '1px solid var(--border)' }} />

      {/* Announcement + active grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Post announcement */}
        <div className="animate-fade-up">
          <h2 className="heading text-lg text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
              style={{ background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.2)' }}>
              📢
            </span>
            Post Announcement
          </h2>
          <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <form onSubmit={postAnnouncement} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--text-muted)' }}>Title</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Announcement title..."
                  value={newAnn.title}
                  onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--text-muted)' }}>Content</label>
                <textarea
                  className="input-field resize-none"
                  rows={4}
                  placeholder="Write your announcement..."
                  value={newAnn.content}
                  onChange={(e) => setNewAnn({ ...newAnn, content: e.target.value })}
                />
              </div>
              <button type="submit" disabled={posting} className="btn-primary w-full">
                {posting ? 'Posting...' : 'Post Announcement →'}
              </button>
            </form>
          </div>
        </div>

        {/* Active announcements */}
        <div className="animate-fade-up">
          <h2 className="heading text-lg text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
              style={{ background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.2)' }}>
              📌
            </span>
            Active Announcements
            <span className="text-sm font-normal px-2 py-0.5 rounded-lg"
              style={{ background: 'var(--surface2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              {announcements.length}
            </span>
          </h2>
          <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            {announcements.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-3xl mb-3">📭</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  No announcements yet
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {announcements.map(a => (
                  <div key={a._id}
                    className="flex items-start justify-between gap-3 p-4 rounded-xl transition-all"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{a.title}</p>
                      <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                        {a.content}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteAnn(a._id)}
                      className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all"
                      style={{ color: 'var(--text-dim)', background: 'transparent' }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = 'rgba(255,77,109,0.15)';
                        e.currentTarget.style.color = 'var(--danger)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--text-dim)';
                      }}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Platform tip */}
      <div className="mt-8 rounded-2xl p-5 animate-fade-up flex items-start gap-4"
        style={{ background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.15)' }}>
        <span className="text-xl flex-shrink-0">💡</span>
        <div>
          <p className="text-sm font-semibold text-white mb-1">Tip — Verify your experts</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Go to <Link to="/admin/users" style={{ color: 'var(--accent)' }}>Manage Users</Link> → filter by Expert → click <strong style={{ color: 'var(--text)' }}>Verify</strong> on trusted experts. Verified experts get a blue badge visible to all clients.
          </p>
        </div>
      </div>

    </div>
  );
}


