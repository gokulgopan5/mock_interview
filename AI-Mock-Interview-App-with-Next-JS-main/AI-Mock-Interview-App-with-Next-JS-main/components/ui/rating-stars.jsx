"use client";
import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ 
  rating, 
  maxRating = 5, 
  size = 'w-4 h-4', 
  className = '',
  showValue = true,
  interactive = false,
  onRatingChange,
  readonly = false
}) => {
  const numericRating = parseFloat(rating) || 0;
  const stars = [];

  const handleStarClick = (value) => {
    if (interactive && !readonly && onRatingChange) {
      onRatingChange(value);
    }
  };

  for (let i = 1; i <= maxRating; i++) {
    const isFilled = i <= numericRating;
    const isHalfFilled = i - 0.5 === numericRating;
    
    stars.push(
      <Star
        key={i}
        className={`${size} ${
          isFilled 
            ? 'fill-yellow-400 text-yellow-400' 
            : isHalfFilled
            ? 'fill-yellow-200 text-yellow-400'
            : 'text-gray-300'
        } ${interactive && !readonly ? 'cursor-pointer hover:text-yellow-400 transition-colors' : ''} ${className}`}
        onClick={() => handleStarClick(i)}
      />
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">{stars}</div>
      {showValue && (
        <span className="text-sm font-medium text-gray-700">
          {numericRating.toFixed(1)}/{maxRating}
        </span>
      )}
    </div>
  );
};

export default RatingStars;
