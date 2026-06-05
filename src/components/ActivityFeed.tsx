import React from 'react';
import type { Activity } from '../types';
import { Plus, Tv, Star, Edit3, Trash2, Sparkles, Check } from 'lucide-react';

interface ActivityFeedProps {
  activities: Activity[];
  loading?: boolean;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, loading = false }) => {
  const formatRelativeTime = (dateString: string) => {
    try {
      const now = new Date();
      const past = new Date(dateString);
      const diffMs = now.getTime() - past.getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHour = Math.floor(diffMin / 60);
      const diffDay = Math.floor(diffHour / 24);

      if (diffMs < 0 || diffSec < 10) return 'just now';
      if (diffSec < 60) return `${diffSec}s ago`;
      if (diffMin < 60) return `${diffMin}m ago`;
      if (diffHour < 24) return `${diffHour}h ago`;
      if (diffDay === 1) return 'yesterday';
      if (diffDay < 7) return `${diffDay}d ago`;
      return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return 'some time ago';
    }
  };

  const getActionIcon = (actionType: Activity['action_type']) => {
    switch (actionType) {
      case 'created':
        return {
          icon: <Plus size={14} />,
          color: 'var(--color-primary)',
          bg: 'rgba(255, 93, 150, 0.15)',
        };
      case 'status_change':
        return {
          icon: <Tv size={14} />,
          color: 'var(--color-cyan)',
          bg: 'rgba(0, 229, 255, 0.15)',
        };
      case 'episode_increment':
        return {
          icon: <Tv size={14} />,
          color: 'var(--color-cyan)',
          bg: 'rgba(0, 229, 255, 0.15)',
        };
      case 'completed':
        return {
          icon: <Sparkles size={14} />,
          color: 'var(--color-completed)',
          bg: 'rgba(0, 230, 118, 0.15)',
        };
      case 'rated':
        return {
          icon: <Star size={14} />,
          color: '#ffca28',
          bg: 'rgba(255, 202, 40, 0.15)',
        };
      case 'notes_update':
        return {
          icon: <Edit3 size={14} />,
          color: 'var(--color-secondary)',
          bg: 'rgba(140, 82, 255, 0.15)',
        };
      case 'deleted':
        return {
          icon: <Trash2 size={14} />,
          color: 'var(--color-dropped)',
          bg: 'rgba(255, 23, 68, 0.15)',
        };
      default:
        return {
          icon: <Check size={14} />,
          color: 'var(--text-muted)',
          bg: 'rgba(255, 255, 255, 0.08)',
        };
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              height: '60px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '8px',
              animation: 'pulse 1.5s infinite',
            }}
          />
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div
        style={{
          padding: '2rem 1rem',
          textAlign: 'center',
          color: 'var(--text-dark)',
          fontSize: '0.9rem',
          border: '1px dashed rgba(255,255,255,0.05)',
          borderRadius: '8px',
        }}
      >
        No activity logged yet. Start watching to fill this timeline!
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        maxHeight: '400px',
        overflowY: 'auto',
        paddingRight: '4px',
      }}
    >
      {activities.map((activity) => {
        const styleInfo = getActionIcon(activity.action_type);
        return (
          <div
            key={activity.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              paddingBottom: '0.75rem',
              borderBottom: '1px solid rgba(255,255,255,0.03)',
            }}
          >
            {/* Action Icon Badge */}
            <div
              style={{
                background: styleInfo.bg,
                color: styleInfo.color,
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
                border: `1px solid rgba(${styleInfo.color === '#ffca28' ? '255,202,40' : '255,255,255'}, 0.05)`,
              }}
            >
              {styleInfo.icon}
            </div>

            {/* Activity Details */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-main)',
                  wordBreak: 'break-word',
                  lineHeight: '1.4',
                }}
              >
                {activity.details}
              </p>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dark)' }}>
                {formatRelativeTime(activity.created_at)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
