import React, { useState } from 'react';
import type { AnimeEntry, AnimeStatus } from '../types';
import { AnimeGrid } from '../components/AnimeGrid';
import { Modal } from '../components/Modal';
import { RatingStars } from '../components/RatingStars';
import { Plus } from 'lucide-react';

interface WatchlistProps {
  entries: AnimeEntry[];
  onSave: (
    animeData: Omit<AnimeEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>,
    id?: string
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onIncrementEpisode: (entry: AnimeEntry) => Promise<void>;
  onDecrementEpisode: (entry: AnimeEntry) => Promise<void>;
}

const initialFormState = {
  title: '',
  status: 'Plan to Watch' as AnimeStatus,
  episodes_watched: 0,
  total_episodes: 0,
  rating: null as number | null,
  notes: '',
  start_date: '',
  finish_date: '',
  image_url: '',
};

export const Watchlist: React.FC<WatchlistProps> = ({
  entries,
  onSave,
  onDelete,
  onIncrementEpisode,
  onDecrementEpisode,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AnimeEntry | null>(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Open modal for a new anime
  const handleAddNewClick = () => {
    setEditingEntry(null);
    setFormData(initialFormState);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open modal to edit an existing anime
  const handleEditClick = (entry: AnimeEntry) => {
    setEditingEntry(entry);
    setFormData({
      title: entry.title,
      status: entry.status,
      episodes_watched: entry.episodes_watched,
      total_episodes: entry.total_episodes || 0,
      rating: entry.rating,
      notes: entry.notes || '',
      start_date: entry.start_date || '',
      finish_date: entry.finish_date || '',
      image_url: entry.image_url || '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  // Form input change handler
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Helper automation: Set start date if user moves status to "Watching"
      if (name === 'status' && value === 'Watching' && !prev.start_date) {
        updated.start_date = new Date().toISOString().split('T')[0];
      }

      // Helper automation: Set finish date & sync episodes if status changes to "Completed"
      if (name === 'status' && value === 'Completed') {
        if (!prev.finish_date) {
          updated.finish_date = new Date().toISOString().split('T')[0];
        }
        if (prev.total_episodes > 0 && prev.episodes_watched !== prev.total_episodes) {
          updated.episodes_watched = prev.total_episodes;
        }
      }

      return updated;
    });
  };

  // Star Rating change handler
  const handleRatingChange = (rating: number | null) => {
    setFormData((prev) => ({ ...prev, rating }));
  };

  // Form submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!formData.title.trim()) {
      setFormError('Anime title is required.');
      return;
    }

    if (formData.episodes_watched < 0) {
      setFormError('Episodes watched cannot be negative.');
      return;
    }

    if (formData.total_episodes > 0 && formData.episodes_watched > formData.total_episodes) {
      setFormError('Episodes watched cannot exceed total episodes.');
      return;
    }

    setSaving(true);
    try {
      // Clean up values (total_episodes = 0 should be stored as 0 or null, we clean it up)
      const dataToSave = {
        ...formData,
        title: formData.title.trim(),
        total_episodes: formData.total_episodes || 0,
        notes: formData.notes.trim() || null,
        start_date: formData.start_date || null,
        finish_date: formData.finish_date || null,
        image_url: formData.image_url.trim() || null,
      };

      await onSave(dataToSave, editingEntry?.id);
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save anime details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Page Title & Add Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
            Anime Watchlist
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Search, filter, and modify your custom collection records.
          </p>
        </div>
        <button className="btn-primary" onClick={handleAddNewClick}>
          <Plus size={18} />
          <span>Add Anime</span>
        </button>
      </div>

      {/* Main Grid View */}
      <AnimeGrid
        entries={entries}
        onEdit={handleEditClick}
        onDelete={onDelete}
        onIncrementEpisode={onIncrementEpisode}
        onDecrementEpisode={onDecrementEpisode}
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEntry ? 'Edit Anime Details' : 'Add New Anime'}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {formError && (
            <div
              style={{
                background: 'rgba(255, 23, 68, 0.15)',
                border: '1px solid rgba(255, 23, 68, 0.3)',
                color: 'var(--color-dropped)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                fontSize: '0.85rem',
              }}
            >
              {formError}
            </div>
          )}

          {/* Title */}
          <div className="form-group">
            <label className="form-label">Anime Title *</label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. Cowboy Bebop"
              value={formData.title}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>

          {/* Status */}
          <div className="form-group">
            <label className="form-label">Watch Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="form-input form-select"
            >
              <option value="Watching">Watching</option>
              <option value="Plan to Watch">Plan to Watch</option>
              <option value="Completed">Completed</option>
              <option value="Dropped">Dropped</option>
            </select>
          </div>

          {/* Episodes watched & Total episodes side-by-side */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Eps Watched</label>
              <input
                type="number"
                name="episodes_watched"
                min={0}
                value={formData.episodes_watched}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Total Eps</label>
              <input
                type="number"
                name="total_episodes"
                min={0}
                placeholder="0 (unknown)"
                value={formData.total_episodes || ''}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
          </div>

          {/* Rating */}
          <div className="form-group">
            <label className="form-label">My Rating (1-10)</label>
            <div>
              <RatingStars rating={formData.rating} onChange={handleRatingChange} size={24} />
            </div>
          </div>

          {/* Image URL */}
          <div className="form-group">
            <label className="form-label">Cover Image URL</label>
            <input
              type="url"
              name="image_url"
              placeholder="e.g. https://domain.com/image.jpg"
              value={formData.image_url}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>

          {/* Dates */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Start Date</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Finish Date</label>
              <input
                type="date"
                name="finish_date"
                value={formData.finish_date}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Notes & Comments</label>
            <textarea
              name="notes"
              rows={3}
              placeholder="Write down some initial thoughts..."
              value={formData.notes}
              onChange={handleInputChange}
              className="form-input"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary"
            disabled={saving}
            style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
          >
            {saving ? 'Saving...' : 'Save Anime Record'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
