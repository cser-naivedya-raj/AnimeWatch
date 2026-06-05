import React, { useState, useMemo } from 'react';
import type { AnimeEntry, AnimeStatus } from '../types';
import { Search, SlidersHorizontal, Plus, Minus, Edit3, Trash2, Calendar, BookOpen } from 'lucide-react';

interface AnimeGridProps {
  entries: AnimeEntry[];
  onEdit: (entry: AnimeEntry) => void;
  onDelete: (id: string) => void;
  onIncrementEpisode: (entry: AnimeEntry) => void;
  onDecrementEpisode: (entry: AnimeEntry) => void;
}

export const AnimeGrid: React.FC<AnimeGridProps> = ({
  entries,
  onEdit,
  onDelete,
  onIncrementEpisode,
  onDecrementEpisode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('updated_at_desc');

  // Filter & Sort Logic
  const filteredAndSortedEntries = useMemo(() => {
    let result = [...entries];

    // Search filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((entry) => entry.title.toLowerCase().includes(query));
    }

    // Status filter
    if (statusFilter !== 'All') {
      result = result.filter((entry) => entry.status === statusFilter);
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'title_asc':
          return a.title.localeCompare(b.title);
        case 'title_desc':
          return b.title.localeCompare(a.title);
        case 'rating_desc':
          return (b.rating || 0) - (a.rating || 0);
        case 'progress_desc':
          return b.episodes_watched - a.episodes_watched;
        case 'updated_at_desc':
        default:
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
    });

    return result;
  }, [entries, searchQuery, statusFilter, sortBy]);

  // Clean status name helper
  const getStatusClassName = (status: AnimeStatus) => {
    switch (status) {
      case 'Watching':
        return 'watching';
      case 'Plan to Watch':
        return 'plan-to-watch';
      case 'Completed':
        return 'completed';
      case 'Dropped':
        return 'dropped';
      default:
        return '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Search, Filter & Sort Controls bar */}
      <div
        className="glass-card animate-fade-in"
        style={{
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          border: '1px solid var(--border-color)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Search box */}
          <div style={{ position: 'relative', flex: '1', minWidth: '260px' }}>
            <Search
              size={18}
              color="var(--text-muted)"
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="text"
              placeholder="Search anime title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.75rem', width: '100%', margin: 0 }}
            />
          </div>

          {/* Sort dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '200px' }}>
            <SlidersHorizontal size={16} color="var(--text-muted)" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-input form-select"
              style={{ margin: 0 }}
            >
              <option value="updated_at_desc">Recently Updated</option>
              <option value="title_asc">Title (A - Z)</option>
              <option value="title_desc">Title (Z - A)</option>
              <option value="rating_desc">Highest Rated</option>
              <option value="progress_desc">Episode Progress</option>
            </select>
          </div>
        </div>

        {/* Status filters horizontal bar */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            overflowX: 'auto',
            paddingBottom: '4px',
            borderTop: '1px solid rgba(255,255,255,0.03)',
            paddingTop: '0.75rem',
          }}
        >
          {['All', 'Watching', 'Plan to Watch', 'Completed', 'Dropped'].map((status) => {
            const count =
              status === 'All'
                ? entries.length
                : entries.filter((e) => e.status === status).length;

            const isActive = statusFilter === status;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className="btn-secondary"
                style={{
                  padding: '0.4rem 0.85rem',
                  fontSize: '0.8rem',
                  borderRadius: '6px',
                  whiteSpace: 'nowrap',
                  background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                  borderColor: isActive ? 'var(--text-muted)' : 'transparent',
                  color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span>{status}</span>
                <span className="badge-count" style={{ fontSize: '0.7rem' }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid container */}
      {filteredAndSortedEntries.length === 0 ? (
        <div
          className="glass-card animate-slide-up"
          style={{
            padding: '4rem 2rem',
            textAlign: 'center',
            borderStyle: 'dashed',
            borderColor: 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📺</div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Anime Found</h3>
          <p style={{ maxWidth: '400px', margin: '0 auto', fontSize: '0.9rem' }}>
            {searchQuery
              ? `We couldn't find any entries matching "${searchQuery}". Try editing your search query!`
              : `You don't have any anime in "${statusFilter}" status. Click "Add Anime" to expand your list!`}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {filteredAndSortedEntries.map((entry) => {
            const hasTotalEpisodes = !!(entry.total_episodes && entry.total_episodes > 0);
            const progressPercent = hasTotalEpisodes
              ? (entry.episodes_watched / entry.total_episodes!) * 100
              : 0;

            const initials = entry.title.substring(0, 2).toUpperCase();

            return (
              <div
                key={entry.id}
                className="glass-card animate-slide-up"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  overflow: 'hidden',
                  border: '1px solid var(--border-color)',
                }}
              >
                {/* Anime Image / Cover Fallback */}
                <div
                  style={{
                    height: '160px',
                    position: 'relative',
                    width: '100%',
                    background: entry.image_url
                      ? `url(${entry.image_url}) center/cover no-repeat`
                      : 'linear-gradient(135deg, rgba(255, 93, 150, 0.08) 0%, rgba(140, 82, 255, 0.15) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  {!entry.image_url && (
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '3.5rem',
                        fontWeight: 900,
                        opacity: 0.15,
                        color: 'var(--text-main)',
                        userSelect: 'none',
                      }}
                    >
                      {initials}
                    </span>
                  )}

                  {/* Status Overlay Badge */}
                  <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
                    <span className={`status-badge ${getStatusClassName(entry.status)}`}>
                      {entry.status}
                    </span>
                  </div>

                  {/* Options overlay (Edit / Delete) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      display: 'flex',
                      gap: '4px',
                    }}
                  >
                    <button
                      onClick={() => onEdit(entry)}
                      className="btn-secondary"
                      style={{
                        padding: '0.4rem',
                        borderRadius: '6px',
                        background: 'rgba(15, 20, 30, 0.8)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                      }}
                      title="Edit Anime"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      onClick={() => onDelete(entry.id)}
                      className="btn-secondary"
                      style={{
                        padding: '0.4rem',
                        borderRadius: '6px',
                        background: 'rgba(255, 23, 68, 0.2)',
                        border: '1px solid rgba(255, 23, 68, 0.3)',
                        color: 'var(--color-dropped)',
                      }}
                      title="Delete Anime"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Anime Info */}
                <div
                  style={{
                    padding: '1.25rem',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        lineHeight: '1.3',
                        height: '2.6em',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={entry.title}
                    >
                      {entry.title}
                    </h3>

                    {/* Rating display */}
                    <div style={{ display: 'flex', alignItems: 'center', height: '20px' }}>
                      {entry.rating ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ color: '#ffca28', display: 'flex', alignItems: 'center' }}>⭐</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                            {entry.rating}/10
                          </span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-dark)' }}>Unrated</span>
                      )}
                    </div>
                  </div>

                  {/* Progress tracker & buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifySelf: 'flex-end', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <BookOpen size={14} />
                        Progress: {entry.episodes_watched} / {hasTotalEpisodes ? entry.total_episodes : '?'} eps
                      </span>
                    </div>

                    {/* Progress Bar */}
                    {hasTotalEpisodes && (
                      <div
                        style={{
                          width: '100%',
                          height: '6px',
                          background: 'rgba(255, 255, 255, 0.05)',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${progressPercent}%`,
                            height: '100%',
                            background: `var(--color-${getStatusClassName(entry.status)})`,
                            borderRadius: '3px',
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                    )}

                    {/* Episode controls */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginTop: '0.25rem',
                      }}
                    >
                      <button
                        onClick={() => onDecrementEpisode(entry)}
                        disabled={entry.episodes_watched <= 0}
                        className="btn-secondary"
                        style={{
                          flex: 1,
                          padding: '0.35rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                        }}
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        onClick={() => onIncrementEpisode(entry)}
                        disabled={hasTotalEpisodes && entry.episodes_watched >= entry.total_episodes!}
                        className="btn-secondary"
                        style={{
                          flex: 1,
                          padding: '0.35rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          borderColor: 'rgba(0, 229, 255, 0.2)',
                          color: 'var(--color-cyan)',
                        }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Dates / Notes footer */}
                  {(entry.start_date || entry.notes) && (
                    <div
                      style={{
                        borderTop: '1px solid rgba(255,255,255,0.03)',
                        paddingTop: '0.5rem',
                        fontSize: '0.75rem',
                        color: 'var(--text-dark)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                      }}
                    >
                      {entry.start_date && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} />
                          {entry.start_date} {entry.finish_date ? `to ${entry.finish_date}` : ''}
                        </span>
                      )}
                      {entry.notes && (
                        <p
                          style={{
                            fontStyle: 'italic',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            color: 'var(--text-muted)',
                          }}
                        >
                          "{entry.notes}"
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
