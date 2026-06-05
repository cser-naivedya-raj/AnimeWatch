import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number | null;
  onChange?: (rating: number | null) => void;
  readonly?: boolean;
  size?: number;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  onChange,
  readonly = false,
  size = 20,
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const handleClick = (index: number) => {
    if (readonly || !onChange) return;
    // If user clicks the current rating star, toggle it off (null)
    if (rating === index) {
      onChange(null);
    } else {
      onChange(index);
    }
  };

  const getStarColor = (starIndex: number) => {
    const currentHoverOrRating = hoverRating !== null ? hoverRating : (rating || 0);
    if (starIndex <= currentHoverOrRating) {
      return '#ffca28'; // active gold color
    }
    return 'rgba(255, 255, 255, 0.15)'; // inactive muted outline
  };

  return (
    <div style={{ display: 'inline-flex', gap: '2px', alignItems: 'center' }}>
      {[...Array(10)].map((_, i) => {
        const starIndex = i + 1;
        return (
          <button
            key={starIndex}
            type="button"
            className={readonly ? '' : 'star-btn'}
            disabled={readonly}
            onClick={() => handleClick(starIndex)}
            onMouseEnter={() => !readonly && setHoverRating(starIndex)}
            onMouseLeave={() => !readonly && setHoverRating(null)}
            style={{
              background: 'none',
              border: 'none',
              cursor: readonly ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '2px',
              outline: 'none',
              color: getStarColor(starIndex),
              transition: 'transform 0.1s ease',
            }}
            title={readonly ? `Rating: ${rating}/10` : `Rate ${starIndex}/10`}
          >
            <Star
              size={size}
              fill={starIndex <= (hoverRating !== null ? hoverRating : (rating || 0)) ? getStarColor(starIndex) : 'none'}
              strokeWidth={1.5}
            />
          </button>
        );
      })}
      {rating !== null && (
        <span
          style={{
            marginLeft: '8px',
            fontSize: '0.9rem',
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
            color: 'var(--text-main)',
          }}
        >
          {rating}
        </span>
      )}
    </div>
  );
};
