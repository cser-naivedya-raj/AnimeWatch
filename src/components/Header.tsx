import React from 'react';
import { Tv, LogOut, Download, LayoutDashboard, List } from 'lucide-react';

interface HeaderProps {
  currentTab: 'dashboard' | 'watchlist';
  setTab: (tab: 'dashboard' | 'watchlist') => void;
  onLogout: () => void;
  deferredPrompt: any; // PWA installation prompt
  showInstallBtn: boolean;
  onInstallClick: () => void;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setTab,
  onLogout,
  deferredPrompt,
  showInstallBtn,
  onInstallClick,
  userEmail,
}) => {
  return (
    <header
      style={{
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'var(--backdrop-blur)',
        WebkitBackdropFilter: 'var(--backdrop-blur)',
        backgroundColor: 'rgba(8, 10, 16, 0.8)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        padding: '1rem 1.5rem',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        {/* App Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setTab('dashboard')}>
          <div
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
              padding: '0.5rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-neon)',
            }}
          >
            <Tv size={24} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 800, lineHeight: 1 }}>
              ANIME<span className="text-neon-pink">WATCH</span>
            </h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Watchlist Manager
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setTab('dashboard')}
            className={`btn-secondary ${currentTab === 'dashboard' ? 'active' : ''}`}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: currentTab === 'dashboard' ? 'rgba(255, 93, 150, 0.15)' : 'transparent',
              borderColor: currentTab === 'dashboard' ? 'var(--color-primary)' : 'transparent',
              color: currentTab === 'dashboard' ? 'var(--color-primary)' : 'var(--text-muted)',
            }}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setTab('watchlist')}
            className={`btn-secondary ${currentTab === 'watchlist' ? 'active' : ''}`}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: currentTab === 'watchlist' ? 'rgba(140, 82, 255, 0.15)' : 'transparent',
              borderColor: currentTab === 'watchlist' ? 'var(--color-secondary)' : 'transparent',
              color: currentTab === 'watchlist' ? 'var(--color-secondary)' : 'var(--text-muted)',
            }}
          >
            <List size={16} />
            <span>Watchlist</span>
          </button>
        </nav>

        {/* Controls & Install Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {showInstallBtn && deferredPrompt && (
            <button
              onClick={onInstallClick}
              className="btn-primary"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--color-cyan) 0%, var(--color-secondary) 100%)',
              }}
            >
              <Download size={16} />
              <span>Install PWA</span>
            </button>
          )}

          {userEmail && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  display: 'none',
                  WebkitLineClamp: 1,
                }}
                className="desktop-email"
              >
                {userEmail}
              </span>
              <button
                onClick={onLogout}
                className="btn-secondary"
                style={{
                  padding: '0.5rem',
                  borderRadius: '8px',
                  borderColor: 'rgba(255, 23, 68, 0.2)',
                  color: 'var(--color-dropped)',
                }}
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (min-width: 640px) {
          .desktop-email {
            display: inline-block !important;
          }
        }
      `}</style>
    </header>
  );
};
