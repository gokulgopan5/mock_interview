"use client";
import React from 'react';
import { Button } from './button';
import { useRouter } from 'next/navigation';
import { Award, BarChart3, Download, Share2, Target } from 'lucide-react';
import RatingStars from './rating-stars';

const InterviewSummary = ({ 
  interviewData, 
  feedbackList, 
  averageRating,
  onDownloadReport,
  onShareResults 
}) => {
  const router = useRouter();

  const getPerformanceLevel = (rating) => {
    if (rating >= 8) return { level: 'Excellent', color: 'text-green-600', bg: 'bg-green-50' };
    if (rating >= 6) return { level: 'Good', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (rating >= 4) return { level: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    return { level: 'Needs Work', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const performance = getPerformanceLevel(parseFloat(averageRating) || 0);

  const calculateCategoryStats = () => {
    const stats = {};
    feedbackList?.forEach(item => {
      const category = item.category || 'general';
      if (!stats[category]) {
        stats[category] = { count: 0, totalScore: 0 };
      }
      stats[category].count++;
      stats[category].totalScore += parseFloat(item.overallScore) || 0;
    });

    return Object.entries(stats).map(([category, data]) => ({
      category,
      average: (data.totalScore / data.count).toFixed(1),
      count: data.count
    }));
  };

  const categoryStats = calculateCategoryStats();

  return (
    <div className='space-y-6'>
      {/* Header Section */}
      <div className='text-center'>
        <div className='inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4'>
          <Award className='w-8 h-8 text-green-600' />
        </div>
        <h1 className='text-3xl font-bold text-gray-900 mb-2'>Interview Complete!</h1>
        <p className='text-gray-600'>{"Here's your comprehensive performance analysis"}</p>
      </div>

      {/* Overall Performance Card */}
      <div className='bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 rounded-2xl'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          <div className='text-center'>
            <p className='text-blue-100 text-sm mb-2'>Overall Rating</p>
            <div className='flex justify-center mb-2'>
              <RatingStars rating={parseFloat(averageRating) || 0} maxRating={10} showValue={false} className="text-white" />
            </div>
            <p className='text-4xl font-bold'>{averageRating || 'N/A'}/10</p>
          </div>
          
          <div className='text-center'>
            <p className='text-blue-100 text-sm mb-2'>Performance Level</p>
            <div className={`inline-flex items-center px-4 py-2 rounded-full ${performance.bg} ${performance.color} text-white font-semibold`}>
              <Target className='w-4 h-4 mr-2' />
              {performance.level}
            </div>
          </div>
          
          <div className='text-center'>
            <p className='text-blue-100 text-sm mb-2'>Questions Answered</p>
            <p className='text-4xl font-bold'>{feedbackList?.length || 0}</p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryStats.length > 0 && (
        <div className='bg-white p-6 rounded-xl border'>
          <h3 className='text-lg font-semibold mb-4 flex items-center gap-2'>
            <BarChart3 className='w-5 h-5' />
            Performance by Category
          </h3>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            {categoryStats.map((stat, index) => (
              <div key={index} className='text-center p-4 bg-gray-50 rounded-lg'>
                <p className='text-sm text-gray-600 mb-1 capitalize'>{stat.category}</p>
                <p className='text-2xl font-bold text-gray-900'>{stat.average}/10</p>
                <p className='text-xs text-gray-500'>{stat.count} questions</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Insights */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='bg-green-50 p-6 rounded-xl border border-green-200'>
          <h3 className='font-semibold text-green-900 mb-3'>Key Strengths</h3>
          <ul className='space-y-2'>
            {feedbackList?.flatMap(item => item.strengths || []).slice(0, 3).map((strength, index) => (
              <li key={index} className='flex items-start gap-2 text-sm text-green-800'>
                <span className='text-green-600 mt-1'>•</span>
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className='bg-yellow-50 p-6 rounded-xl border border-yellow-200'>
          <h3 className='font-semibold text-yellow-900 mb-3'>Areas to Improve</h3>
          <ul className='space-y-2'>
            {feedbackList?.flatMap(item => item.improvements || []).slice(0, 3).map((improvement, index) => (
              <li key={index} className='flex items-start gap-2 text-sm text-yellow-800'>
                <span className='text-yellow-600 mt-1'>•</span>
                <span>{improvement}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Buttons */}
      <div className='flex flex-col sm:flex-row gap-4 justify-center'>
        <Button 
          onClick={() => router.push('/dashboard')}
          className='flex items-center gap-2'
        >
          Back to Dashboard
        </Button>
        
        {onDownloadReport && (
          <Button 
            variant='outline'
            onClick={onDownloadReport}
            className='flex items-center gap-2'
          >
            <Download className='w-4 h-4' />
            Download Report
          </Button>
        )}
        
        {onShareResults && (
          <Button 
            variant='outline'
            onClick={onShareResults}
            className='flex items-center gap-2'
          >
            <Share2 className='w-4 h-4' />
            Share Results
          </Button>
        )}
      </div>
    </div>
  );
};

export default InterviewSummary;
