import React from 'react';
import type { AnimeEntry, Activity } from '../types';
import { StatCard } from '../components/StatCard';
import { ProgressRing } from '../components/ProgressRing';
import { ActivityFeed } from '../components/ActivityFeed';
import { Tv, List, Play, Award, Plus, Calendar } from 'lucide-react';

interface DashboardProps {
  entries: AnimeEntry[];
  activities: Activity[];
  onIncrementEpisode: (entry: AnimeEntry) => void;
  setTab: (tab: 'dashboard' | 'watchlist') => void;
  loading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  entries,
  activities,
  onIncrementEpisode,
  setTab,
  loading,
}) => {
  // Compute metric calculations
  const stats = React.useMemo(() => {
    const total = entries.length;
    const watching = entries.filter((e) => e.status === 'Watching').length;
    const planToWatch = entries.filter((e) => e.status === 'Plan to Watch').length;
    const completed = entries.filter((e) => e.status === 'Completed').length;
    const dropped = entries.filter((e) => e.status === 'Dropped').length;
    const episodesWatchedTotal = entries.reduce((acc, curr) => acc + curr.episodes_watched, 0);
    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    return {
      total,
      watching,
      planToWatch,
      completed,
      dropped,
      episodesWatchedTotal,
      completionRate,
    };
  }, [entries]);

  // Filter for top items currently watching (max 3-4 for dashboard quick panel)
  const watchingList = React.useMemo(() => {
    return entries.filter((e) => e.status === 'Watching').slice(0, 4);
  }, [entries]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
            Welcome Back!
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Here is your anime viewing statistics and progress feed.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setTab('watchlist')}>
          <Plus size={16} />
          <span>Manage Watchlist</span>
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Anime"
          value={stats.total}
          icon={<List size={22} />}
          color="var(--text-main)"
          description="Anime entries total"
        />
        <StatCard
          title="Watching"
          value={stats.watching}
          icon={<Play size={22} />}
          color="var(--color-watching)"
          description="Currently viewing"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={<Award size={22} />}
          color="var(--color-completed)"
          description="Finished series"
        />
        <StatCard
          title="Episodes Logged"
          value={stats.episodesWatchedTotal}
          icon={<Tv size={22} />}
          color="var(--color-cyan)"
          description="Total episodes watched"
        />
      </div>

      {/* Dashboard split columns */}
      <div className="dashboard-layout">
        {/* Left Side: Completion Rate & Continue Watching */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Progress Overview glass card */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
            <div style={{ flex: '1 1 200px' }}>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Watchlist Completion
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                You have finished <strong className="text-neon-pink">{stats.completed}</strong> out of your <strong className="text-neon-violet">{stats.total}</strong> tracked anime entries. Keep watching to hit 100%!
              </p>
              <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--color-plantowatch)', fontWeight: 700 }}>{stats.planToWatch}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: '4px' }}>Plan to Watch</span>
                </div>
                <div>
                  <span style={{ color: 'var(--color-dropped)', fontWeight: 700 }}>{stats.dropped}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: '4px' }}>Dropped</span>
                </div>
              </div>
            </div>
            <div style={{ flexShrink: 0, margin: '0 auto' }}>
              <ProgressRing progress={stats.completionRate} color="var(--color-primary)" radius={65} stroke={8} />
            </div>
          </div>

          {/* Continue Watching Panel */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Play size={18} className="text-cyan" />
              <span>Continue Watching</span>
            </h3>

            {watchingList.length === 0 ? (
              <div
                style={{
                  padding: '2.5rem 1rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.9rem',
                  border: '1px dashed rgba(255,255,255,0.05)',
                  borderRadius: '8px',
                }}
              >
                No active anime currently in "Watching" status.{' '}
                <button
                  onClick={() => setTab('watchlist')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    fontFamily: 'inherit',
                  }}
                >
                  Browse your watchlist
                </button>{' '}
                to start one!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {watchingList.map((entry) => {
                  const hasTotal = !!(entry.total_episodes && entry.total_episodes > 0);
                  const percent = hasTotal ? (entry.episodes_watched / entry.total_episodes!) * 100 : 0;

                  return (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        padding: '0.75rem 1rem',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.03)',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            color: 'var(--text-main)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {entry.title}
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '4px' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Episode {entry.episodes_watched} of {hasTotal ? entry.total_episodes : '?'}
                          </span>
                        </div>

                        {/* Tiny Progress Bar */}
                        {hasTotal && (
                          <div
                            style={{
                              width: '100%',
                              height: '4px',
                              background: 'rgba(255, 255, 255, 0.05)',
                              borderRadius: '2px',
                              marginTop: '6px',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${percent}%`,
                                height: '100%',
                                background: 'var(--color-watching)',
                                borderRadius: '2px',
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {/* Episode Quick Increment Button */}
                      <button
                        onClick={() => onIncrementEpisode(entry)}
                        disabled={hasTotal && entry.episodes_watched >= entry.total_episodes!}
                        className="btn-secondary"
                        style={{
                          padding: '0.5rem',
                          borderRadius: '8px',
                          borderColor: 'rgba(0, 229, 255, 0.2)',
                          color: 'var(--color-watching)',
                        }}
                        title="Increment episode"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Recent Activity Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.5rem', height: '100%' }}>
            <h3
              style={{
                fontSize: '1.25rem',
                fontFamily: 'var(--font-display)',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <Calendar size={18} className="text-neon-pink" />
              <span>Recent Activity</span>
            </h3>
            <ActivityFeed activities={activities} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};
