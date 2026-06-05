import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color?: string; // Border color for left side highlights
  description?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = 'var(--color-primary)',
  description,
}) => {
  return (
    <div
      className="glass-card animate-slide-up"
      style={{
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        borderLeft: `4px solid ${color}`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <span
          style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: '2rem',
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
            color: 'var(--text-main)',
            lineHeight: 1.2,
          }}
        >
          {value}
        </span>
        {description && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dark)' }}>
            {description}
          </span>
        )}
      </div>
      <div
        style={{
          background: `rgba(${color.includes('primary') ? '255, 93, 150' : color.includes('secondary') ? '140, 82, 255' : '255,255,255'}, 0.08)`,
          padding: '0.75rem',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color,
        }}
      >
        {icon}
      </div>
    </div>
  );
};
