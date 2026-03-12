// Interview analytics and reporting utilities

export class InterviewAnalytics {
  constructor() {
    this.weightFactors = {
      technical: 0.4,
      behavioral: 0.3,
      situational: 0.3
    };
  }

  // Generate comprehensive interview report
  generateReport(feedbackList, interviewData) {
    if (!feedbackList || feedbackList.length === 0) {
      return this.generateEmptyReport();
    }

    const overallStats = this.calculateOverallStats(feedbackList);
    const categoryAnalysis = this.analyzeByCategory(feedbackList);
    const trendAnalysis = this.analyzeTrends(feedbackList);
    const recommendations = this.generateRecommendations(feedbackList, overallStats);

    return {
      interviewInfo: {
        jobPosition: interviewData?.jobPosition || 'Unknown',
        jobExperience: interviewData?.jobExperience || 'Unknown',
        completedAt: new Date().toISOString(),
        totalQuestions: feedbackList.length
      },
      overallPerformance: overallStats,
      categoryBreakdown: categoryAnalysis,
      trends: trendAnalysis,
      recommendations,
      detailedFeedback: feedbackList
    };
  }

  // Calculate overall statistics
  calculateOverallStats(feedbackList) {
    const ratings = feedbackList
      .map(item => parseFloat(item.overallScore) || parseFloat(item.rating?.split('/')[0]) || 0)
      .filter(r => r > 0);

    const averageRating = ratings.length > 0 
      ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
      : 0;

    const performanceMetrics = this.calculatePerformanceMetrics(feedbackList);
    const strengths = this.extractTopStrengths(feedbackList);
    const improvements = this.extractTopImprovements(feedbackList);

    return {
      averageRating: parseFloat(averageRating),
      totalQuestions: feedbackList.length,
      performanceLevel: this.getPerformanceLevel(averageRating),
      metrics: performanceMetrics,
      topStrengths: strengths,
      topImprovements: improvements
    };
  }

  // Calculate performance metrics
  calculatePerformanceMetrics(feedbackList) {
    const metrics = {
      confidence: { High: 0, Medium: 0, Low: 0 },
      relevance: { High: 0, Medium: 0, Low: 0 },
      clarity: { High: 0, Medium: 0, Low: 0 }
    };

    feedbackList.forEach(item => {
      ['confidence', 'relevance', 'clarity'].forEach(metric => {
        const level = item[metric];
        if (level && metrics[metric][level] !== undefined) {
          metrics[metric][level]++;
        }
      });
    });

    // Calculate percentages
    Object.keys(metrics).forEach(metric => {
      const total = Object.values(metrics[metric]).reduce((sum, count) => sum + count, 0);
      metrics[metric].highPercentage = total > 0 ? (metrics[metric].High / total * 100).toFixed(1) : 0;
    });

    return metrics;
  }

  // Analyze performance by category
  analyzeByCategory(feedbackList) {
    const categories = {};
    
    feedbackList.forEach(item => {
      const category = item.category || 'general';
      if (!categories[category]) {
        categories[category] = {
          count: 0,
          totalScore: 0,
          questions: []
        };
      }
      
      categories[category].count++;
      categories[category].totalScore += parseFloat(item.overallScore) || 0;
      categories[category].questions.push({
        question: item.question,
        rating: parseFloat(item.overallScore) || 0,
        strengths: item.strengths || [],
        improvements: item.improvements || []
      });
    });

    // Calculate averages and performance levels
    Object.keys(categories).forEach(category => {
      const data = categories[category];
      data.averageRating = (data.totalScore / data.count).toFixed(1);
      data.performanceLevel = this.getPerformanceLevel(data.averageRating);
      data.weight = this.weightFactors[category] || 0.1;
    });

    return categories;
  }

  // Analyze trends across the interview
  analyzeTrends(feedbackList) {
    const sortedFeedback = feedbackList
      .filter(item => item.createdAt)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    if (sortedFeedback.length < 2) {
      return { trend: 'insufficient_data', improvement: 0 };
    }

    const firstHalf = sortedFeedback.slice(0, Math.floor(sortedFeedback.length / 2));
    const secondHalf = sortedFeedback.slice(Math.floor(sortedFeedback.length / 2));

    const firstHalfAvg = this.calculateAverageRating(firstHalf);
    const secondHalfAvg = this.calculateAverageRating(secondHalf);

    const improvement = secondHalfAvg - firstHalfAvg;
    const trend = improvement > 0.5 ? 'improving' : improvement < -0.5 ? 'declining' : 'stable';

    return {
      trend,
      improvement: improvement.toFixed(1),
      firstHalfAverage: firstHalfAvg.toFixed(1),
      secondHalfAverage: secondHalfAvg.toFixed(1)
    };
  }

  // Generate personalized recommendations
  generateRecommendations(feedbackList, overallStats) {
    const recommendations = [];
    const metrics = overallStats.metrics;

    // Confidence recommendations
    if (metrics.confidence.highPercentage < 50) {
      recommendations.push({
        category: 'confidence',
        priority: 'high',
        title: 'Build Confidence',
        description: 'Practice speaking more assertively about your experience. Use confident language like "I accomplished" rather than "I think I did".',
        actionItems: [
          'Practice with mock interviews',
          'Record and review your answers',
          'Focus on your achievements and successes'
        ]
      });
    }

    // Relevance recommendations
    if (metrics.relevance.highPercentage < 60) {
      recommendations.push({
        category: 'relevance',
        priority: 'high',
        title: 'Improve Answer Relevance',
        description: 'Connect your answers more directly to the job requirements and company needs.',
        actionItems: [
          'Study the job description thoroughly',
          'Research the company culture and values',
          'Prepare examples that match the required skills'
        ]
      });
    }

    // Clarity recommendations
    if (metrics.clarity.highPercentage < 70) {
      recommendations.push({
        category: 'clarity',
        priority: 'medium',
        title: 'Enhance Communication Clarity',
        description: 'Structure your answers more clearly and use concise language.',
        actionItems: [
          'Use the STAR method (Situation, Task, Action, Result)',
          'Practice speaking in shorter, clearer sentences',
          'Avoid technical jargon unless necessary'
        ]
      });
    }

    // Performance level specific recommendations
    if (overallStats.performanceLevel === 'Needs Work') {
      recommendations.push({
        category: 'overall',
        priority: 'high',
        title: 'Comprehensive Improvement Needed',
        description: 'Focus on fundamental interview skills and build a strong foundation.',
        actionItems: [
          'Take a basic interview preparation course',
          'Practice with a career coach or mentor',
          'Study common interview questions for your role'
        ]
      });
    }

    return recommendations;
  }

  // Extract top strengths from feedback
  extractTopStrengths(feedbackList) {
    const strengthCounts = {};
    
    feedbackList.forEach(item => {
      (item.strengths || []).forEach(strength => {
        strengthCounts[strength] = (strengthCounts[strength] || 0) + 1;
      });
    });

    return Object.entries(strengthCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([strength, count]) => ({ strength, count }));
  }

  // Extract top improvements from feedback
  extractTopImprovements(feedbackList) {
    const improvementCounts = {};
    
    feedbackList.forEach(item => {
      (item.improvements || []).forEach(improvement => {
        improvementCounts[improvement] = (improvementCounts[improvement] || 0) + 1;
      });
    });

    return Object.entries(improvementCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([improvement, count]) => ({ improvement, count }));
  }

  // Helper methods
  calculateAverageRating(feedback) {
    const ratings = feedback
      .map(item => parseFloat(item.overallScore) || parseFloat(item.rating?.split('/')[0]) || 0)
      .filter(r => r > 0);
    
    return ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : 0;
  }

  getPerformanceLevel(rating) {
    const numRating = parseFloat(rating);
    if (numRating >= 8) return 'Excellent';
    if (numRating >= 6) return 'Good';
    if (numRating >= 4) return 'Fair';
    return 'Needs Work';
  }

  generateEmptyReport() {
    return {
      interviewInfo: {
        completedAt: new Date().toISOString(),
        totalQuestions: 0
      },
      overallPerformance: {
        averageRating: 0,
        totalQuestions: 0,
        performanceLevel: 'No Data'
      },
      categoryBreakdown: {},
      trends: { trend: 'no_data' },
      recommendations: [],
      detailedFeedback: []
    };
  }

  // Export report to different formats
  exportToPDF(report) {
    // This would integrate with a PDF library like jsPDF
    return {
      type: 'pdf',
      content: 'PDF export functionality to be implemented',
      data: report
    };
  }

  exportToJSON(report) {
    return {
      type: 'json',
      content: JSON.stringify(report, null, 2),
      filename: `interview-report-${Date.now()}.json`
    };
  }

  exportToCSV(report) {
    const csvData = this.convertFeedbackToCSV(report.detailedFeedback);
    return {
      type: 'csv',
      content: csvData,
      filename: `interview-feedback-${Date.now()}.csv`
    };
  }

  convertFeedbackToCSV(feedbackList) {
    const headers = ['Question', 'Rating', 'Confidence', 'Relevance', 'Clarity', 'Strengths', 'Improvements'];
    const rows = feedbackList.map(item => [
      `"${item.question.replace(/"/g, '""')}"`,
      item.overallScore || item.rating || 'N/A',
      item.confidence || 'N/A',
      item.relevance || 'N/A',
      item.clarity || 'N/A',
      `"${(item.strengths || []).join('; ')}"`,
      `"${(item.improvements || []).join('; ')}"`
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }
}

export default InterviewAnalytics;
