import { NextRequest, NextResponse } from 'next/server';
import { createUserAnswer, getUserAnswers } from '@/utils/firebase-db';
import FeedbackGenerator from '@/utils/feedback-generator';

export async function POST(request) {
  try {
    const {
      mockIdRef,
      question,
      correctAns,
      userAns,
      userEmail,
      jobContext = {}
    } = await request.json();

    // Validate required fields
    if (!mockIdRef || !question || !userAns || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate enhanced feedback
    const feedbackGenerator = new FeedbackGenerator();
    const feedbackData = feedbackGenerator.generateFeedback(
      userAns,
      correctAns || '',
      question,
      jobContext
    );

    // Save to database
    const answerData = {
      mockIdRef,
      question,
      correctAns: correctAns || '',
      userAns,
      userEmail,
      ...feedbackData,
      createdAt: new Date().toISOString()
    };

    const docId = await createUserAnswer(answerData);

    return NextResponse.json({
      success: true,
      id: docId,
      feedback: feedbackData
    });

  } catch (error) {
    console.error('Error saving feedback:', error);
    return NextResponse.json(
      { error: 'Failed to save feedback' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mockId = searchParams.get('mockId');

    if (!mockId) {
      return NextResponse.json(
        { error: 'mockId parameter is required' },
        { status: 400 }
      );
    }

    const answers = await getUserAnswers(mockId);

    // Calculate overall statistics
    const stats = calculateInterviewStats(answers);

    return NextResponse.json({
      success: true,
      answers,
      stats
    });

  } catch (error) {
    console.error('Error fetching feedback:', error);
    return NextResponse.json(
      { error: 'Failed to fetch feedback' },
      { status: 500 }
    );
  }
}

function calculateInterviewStats(answers) {
  if (!answers || answers.length === 0) {
    return {
      totalQuestions: 0,
      averageRating: 0,
      categoryBreakdown: {},
      performanceMetrics: {
        confidence: { high: 0, medium: 0, low: 0 },
        relevance: { high: 0, medium: 0, low: 0 },
        clarity: { high: 0, medium: 0, low: 0 }
      }
    };
  }

  const ratings = answers
    .map(a => parseFloat(a.overallScore) || 0)
    .filter(r => r > 0);

  const averageRating = ratings.length > 0 
    ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
    : 0;

  // Category breakdown
  const categoryBreakdown = {};
  answers.forEach(answer => {
    const category = answer.category || 'general';
    if (!categoryBreakdown[category]) {
      categoryBreakdown[category] = { count: 0, totalScore: 0 };
    }
    categoryBreakdown[category].count++;
    categoryBreakdown[category].totalScore += parseFloat(answer.overallScore) || 0;
  });

  // Calculate averages for each category
  Object.keys(categoryBreakdown).forEach(category => {
    const { count, totalScore } = categoryBreakdown[category];
    categoryBreakdown[category].average = (totalScore / count).toFixed(1);
  });

  // Performance metrics
  const performanceMetrics = {
    confidence: { high: 0, medium: 0, low: 0 },
    relevance: { high: 0, medium: 0, low: 0 },
    clarity: { high: 0, medium: 0, low: 0 }
  };

  answers.forEach(answer => {
    ['confidence', 'relevance', 'clarity'].forEach(metric => {
      const level = answer[metric]?.toLowerCase();
      if (level && performanceMetrics[metric][level] !== undefined) {
        performanceMetrics[metric][level]++;
      }
    });
  });

  return {
    totalQuestions: answers.length,
    averageRating,
    categoryBreakdown,
    performanceMetrics
  };
}
