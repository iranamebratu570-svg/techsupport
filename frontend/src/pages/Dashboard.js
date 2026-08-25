import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Api from '../utils/Api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqRes, annRes] = await Promise.all([
          Api.get('/requests?status=pending'),
          Api.get('/admin/announcements'),
        ]);
        setRequests(reqRes.data.requests?.slice(0, 4) || []);
        setAnnouncements(annRes.data.announcements?.slice(0, 2) || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" text="Loading..." />
    </div>
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const clientCards = [
    { label: 'Find Experts',  icon: '🔍', to: '/experts',        desc: 'Browse verified professionals', accent: 'var(--accent)',  bg: 'rgba(14,165,233,0.1)',  border: 'rgba(14,165,233,0.2)' },
    { label: 'Post Request',  icon: '✦',  to: '/create-request', desc: 'Describe your issue',           accent: '#a78bfa',         bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)' },
    { label: 'My Requests',   icon: '◈',  to: '/my-requests',    desc: 'Track your tickets',            accent: '#34d399',         bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)' },
    { label: 'Help & FAQ',    icon: '◎',  to: '/help',           desc: 'Common questions',              accent: '#ffb347',         bg: 'rgba(255,179,71,0.1)',  border: 'rgba(255,179,71,0.2)' },
  ];

  const expertCards = [
    { label: 'Open Requests', icon: '◈',  to: '/requests',    desc: 'Browse client requests', accent: 'var(--accent)',  bg: 'rgba(14,165,233,0.1)',  border: 'rgba(14,165,233,0.2)' },
    { label: 'My Work',       icon: '✦',  to: '/my-requests', desc: 'Active assignments',     accent: '#a78bfa',        bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)' },
    { label: 'My Profile',    icon: '◎',  to: '/profile',     desc: 'Edit your profile',      accent: '#34d399',        bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)' },
    { label: 'Earnings',      icon: '◆',  to: '/my-requests', desc: 'Payment history',        accent: '#ffb347',        bg: 'rgba(255,179,71,0.1)',  border: 'rgba(255,179,71,0.2)' },
  ];

  const cards = user?.role === 'expert' ? expertCards : clientCards;

  const urgencyColor = { low: '#34d399', medium: '#ffb347', high: '#ff9a3c', critical: 'var(--danger)' };
  const statusColor  = { pending: '#ffb347', accepted: 'var(--accent)', 'in-progress': '#a78bfa', completed: '#34d399', cancelled: 'var(--text-dim)' };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-10 animate-fade-up">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--accent)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="heading text-4xl text-white">
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          {user?.role === 'expert'
            ? `${requests.length} open requests waiting for your expertise`
            : 'Ready to solve your tech problems?'}
        </p>
      </div>

      {/* Announcements */}
      {announcements.map(a => (
        <div key={a._id} className="mb-4 rounded-2xl px-5 py-4 flex items-start gap-3 animate-fade-up"
          style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}>
          <span style={{ color: 'var(--accent)' }}>📢</span>
          <div>
            <p className="text-sm font-semibold text-white">{a.title}</p>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{a.content}</p>
          </div>
        </div>
      ))}

      {/* Quick action cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 stagger">
        {cards.map((card, i) => (
          <Link key={i} to={card.to}
            className="rounded-2xl p-5 animate-fade-up group cursor-pointer transition-all duration-200 hover:-translate-y-1"
            style={{ background: card.bg, border: `1px solid ${card.border}` }}>
            <div className="text-2xl mb-4 transition-transform group-hover:scale-110">
              {card.icon}
            </div>
            <p className="font-semibold text-white text-sm mb-1">{card.label}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{card.desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent requests */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="heading text-xl text-white">
            {user?.role === 'expert' ? 'Open Requests' : 'Recent Activity'}
          </h2>
          <Link to={user?.role === 'expert' ? '/requests' : '/my-requests'}
            className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
            View all →
          </Link>
        </div>

        {requests.length === 0 ? (
          <div className="rounded-2xl p-12 text-center"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <p className="text-5xl mb-4">{user?.role === 'expert' ? '📭' : '🚀'}</p>
            <p className="font-medium text-white mb-1">
              {user?.role === 'expert' ? 'No open requests right now' : "You're all caught up!"}
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
              {user?.role === 'client' ? 'Post a request to get started' : 'Check back soon for new requests'}
            </p>
            {user?.role === 'client' && (
              <Link to="/create-request" className="btn-primary">Post a Request</Link>
            )}
          </div>
        ) : (
          <div className="space-y-3 stagger">
            {requests.map((r, i) => (
              <Link key={r._id} to={`/requests/${r._id}`}
                className="flex items-center gap-4 rounded-2xl p-4 animate-fade-up transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div className="w-1 self-stretch rounded-full flex-shrink-0"
                  style={{ background: urgencyColor[r.urgency] || 'var(--text-dim)', minHeight: '40px' }} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm truncate">{r.title}</p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                    {r.category} · {r.clientId?.name}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="badge text-xs px-2.5 py-1 rounded-lg font-medium"
                    style={{ background: `${statusColor[r.status]}18`, color: statusColor[r.status] }}>
                    {r.status}
                  </span>
                  <span style={{ color: 'var(--text-dim)' }}>→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}









