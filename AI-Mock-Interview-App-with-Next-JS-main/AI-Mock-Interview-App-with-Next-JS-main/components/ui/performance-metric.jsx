"use client";
import React from 'react';
import { CheckCircle, AlertCircle, XCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const PerformanceMetric = ({ 
  title, 
  value, 
  level = 'High', // High, Medium, Low
  trend = null, // up, down, neutral
  description = '',
  className = ''
}) => {
  const getLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case 'high':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: <CheckCircle className="w-4 h-4 text-green-600" />
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: <AlertCircle className="w-4 h-4 text-yellow-600" />
        };
      case 'low':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: <XCircle className="w-4 h-4 text-red-600" />
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: <Minus className="w-4 h-4 text-gray-600" />
        };
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3 text-green-600" />;
      case 'down':
        return <TrendingDown className="w-3 h-3 text-red-600" />;
      case 'neutral':
        return <Minus className="w-3 h-3 text-gray-600" />;
      default:
        return null;
    }
  };

  const colors = getLevelColor(level);

  return (
    <div className={`p-3 rounded-lg border ${colors.bg} ${colors.border} ${className}`}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          {colors.icon}
          <span className="text-xs font-medium text-gray-600">{title}</span>
        </div>
        {trend && getTrendIcon(trend)}
      </div>
      <div className={`text-sm font-bold ${colors.text}`}>{value}</div>
      {description && (
        <div className="text-xs text-gray-600 mt-1">{description}</div>
      )}
    </div>
  );
};

export default PerformanceMetric;
