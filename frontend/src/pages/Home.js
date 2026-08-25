import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    { icon: '⚡', title: 'Instant Matching', desc: 'Get matched with the right expert in minutes, not hours.' },
    { icon: '💬', title: 'Live Chat', desc: 'Real-time messaging with your expert while they solve your issue.' },
    { icon: '📹', title: 'Video Calls', desc: 'Face-to-face support via built-in WebRTC video calling.' },
    { icon: '⭐', title: 'Verified Experts', desc: 'Every expert is reviewed and verified by our admin team.' },
    { icon: '🔒', title: 'Secure & Private', desc: 'End-to-end encrypted chats and secure payment processing.' },
    { icon: '📱', title: 'Works Anywhere', desc: 'Fully responsive — use it on desktop, tablet, or mobile.' },
  ];

  const steps = [
    { n: '01', title: 'Post Your Issue', desc: 'Describe your tech problem, set urgency level and budget.' },
    { n: '02', title: 'Expert Accepts', desc: 'A verified expert reviews and accepts your request.' },
    { n: '03', title: 'Chat & Video Call', desc: 'Work together in real-time via chat or video call.' },
    { n: '04', title: 'Problem Solved', desc: 'Mark complete and leave a review for your expert.' },
  ];

  const stats = [
    { value: '500+', label: 'Verified Experts' },
    { value: '2,400+', label: 'Issues Resolved' },
    { value: '98%', label: 'Satisfaction Rate' },
    { value: '< 5min', label: 'Avg Response Time' },
  ];

  const categories = [
    { icon: '🌐', label: 'Networking' },
    { icon: '💻', label: 'Hardware' },
    { icon: '🖥️', label: 'Software' },
    { icon: '🔐', label: 'Security' },
    { icon: '📱', label: 'Mobile' },
    { icon: '☁️', label: 'Cloud' },
    { icon: '🗄️', label: 'Database' },
    { icon: '🔧', label: 'Other' },
  ];

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', overflowX: 'hidden' }}>

      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass' : ''}`}
        style={{ borderBottom: scrolled ? '1px solid var(--border)' : 'none' }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #6c63ff, #ff6b9d)' }}>TC</div>
            <span className="heading text-lg text-white">Tech<span className="gradient-text">Connect</span></span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            {['Features', 'How It Works', 'Categories'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
                className="text-sm transition-colors" style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => e.target.style.color = 'white'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
                {item}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-2 px-4">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-16">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: 'radial-gradient(circle, #6c63ff, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: 'radial-gradient(circle, #ff6b9d, transparent)' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5 blur-3xl"
            style={{ background: 'radial-gradient(circle, #00d4aa, transparent)' }} />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-8 animate-fade-up"
            style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)', color: 'var(--accent)' }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
            Community-powered tech support platform
          </div>

          <h1 className="heading text-6xl md:text-7xl text-white leading-tight mb-6 animate-fade-up"
            style={{ animationDelay: '100ms' }}>
            Fix your tech<br />
            <span className="gradient-text">problems fast.</span>
          </h1>

          <p className="text-xl mb-10 max-w-2xl mx-auto animate-fade-up"
            style={{ color: 'var(--text-muted)', animationDelay: '200ms', lineHeight: '1.7' }}>
            Connect with verified tech experts for instant support via live chat and video calls.
            Get help with networking, software, security, and more.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up"
            style={{ animationDelay: '300ms' }}>
            <Link to="/register" className="btn-primary px-8 py-4 text-base">
              Get Help Now →
            </Link>
            <Link to="/register" state={{ role: 'expert' }}
              className="btn-secondary px-8 py-4 text-base">
              Become an Expert
            </Link>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 animate-fade-up"
            style={{ animationDelay: '400ms' }}>
            {stats.map((s, i) => (
              <div key={i} className="rounded-2xl px-4 py-5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <p className="heading text-3xl text-white">{s.value}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent)' }}>
              What we cover
            </p>
            <h2 className="heading text-4xl text-white">Every tech problem,<br />one platform.</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 stagger">
            {categories.map((cat, i) => (
              <div key={i} className="card-hover text-center py-8 animate-fade-up cursor-pointer group">
                <div className="text-4xl mb-3 transition-transform group-hover:scale-110">{cat.icon}</div>
                <p className="font-semibold text-white text-sm">{cat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6" style={{ background: 'var(--surface)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent)' }}>
              Simple process
            </p>
            <h2 className="heading text-4xl text-white">How it works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger">
            {steps.map((step, i) => (
              <div key={i} className="relative animate-fade-up">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px z-0"
                    style={{ background: 'linear-gradient(90deg, var(--accent), transparent)' }} />
                )}
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 font-mono text-sm font-bold"
                    style={{ background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)', color: 'var(--accent)' }}>
                    {step.n}
                  </div>
                  <h3 className="font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent)' }}>
              Why TechConnect
            </p>
            <h2 className="heading text-4xl text-white">Everything you need<br />to get unstuck.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
            {features.map((f, i) => (
              <div key={i} className="card-hover animate-fade-up group">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-5 transition-transform group-hover:scale-110"
                  style={{ background: 'rgba(108,99,255,0.1)' }}>
                  {f.icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="rounded-3xl p-12 relative overflow-hidden"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="absolute inset-0 opacity-20"
              style={{ background: 'radial-gradient(circle at 50% 0%, #6c63ff, transparent 70%)' }} />
            <div className="relative z-10">
              <h2 className="heading text-4xl text-white mb-4">
                Ready to get your<br /><span className="gradient-text">tech fixed?</span>
              </h2>
              <p className="mb-8" style={{ color: 'var(--text-muted)' }}>
                Join thousands of users who get their tech problems solved every day.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="btn-primary px-8 py-3.5">
                  Start for Free →
                </Link>
                <Link to="/login" className="btn-secondary px-8 py-3.5">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
              style={{ background: 'linear-gradient(135deg, #6c63ff, #ff6b9d)' }}>TC</div>
            <span className="heading text-base text-white">TechConnect</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            © 2026 TechConnect. Community Tech Support Platform.
          </p>
          <div className="flex gap-5">
            {['Help', 'Privacy', 'Terms'].map(item => (
              <Link key={item} to="/help" className="text-sm transition-colors"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => e.target.style.color = 'white'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
                {item}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}