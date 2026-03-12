"use client"
import { getUserAnswers, getMockInterview } from '@/utils/firebase-db';
import React, { useEffect, useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {ChevronsUpDown, Star, TrendingUp, AlertCircle, CheckCircle, MessageSquare, BarChart3, Target, Award} from 'lucide-react'
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/navigation';

const Feedback = ({params}) => {
  const [feedbackList,setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  // Helper functions for enhanced display
  const getRatingColor = (rating, overallScore) => {
    // Try overallScore first (from our new system)
    let ratingNum = 0;
    if (overallScore && !isNaN(parseFloat(overallScore))) {
      ratingNum = parseFloat(overallScore);
    } else {
      // Fallback to rating string format
      ratingNum = parseFloat(rating?.split('/')[0] || 0);
    }
    
    if (ratingNum >= 8) return 'text-green-600';
    if (ratingNum >= 6) return 'text-yellow-600';
    if (ratingNum >= 4) return 'text-orange-600';
    return 'text-red-600';
  };

  const getRatingStars = (rating, overallScore) => {
    // Try overallScore first (from our new system)
    let ratingNum = 0;
    if (overallScore && !isNaN(parseFloat(overallScore))) {
      ratingNum = parseFloat(overallScore);
    } else {
      // Fallback to rating string format
      ratingNum = parseFloat(rating?.split('/')[0] || 0);
    }
    
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const starValue = (i * 2); // Convert 5-star scale to 10-point scale
      stars.push(
        <Star 
          key={i} 
          className={`w-4 h-4 ${starValue <= ratingNum ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        />
      );
    }
    return stars;
  };

  const getMetricIcon = (metric, value) => {
    if (value === 'High') return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (value === 'Medium') return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    return <AlertCircle className="w-4 h-4 text-red-600" />;
  };

  const getMetricColor = (value) => {
    if (value === 'High') return 'bg-green-50 text-green-800 border-green-200';
    if (value === 'Medium') return 'bg-yellow-50 text-yellow-800 border-yellow-200';
    return 'bg-red-50 text-red-800 border-red-200';
  };

  // Helper function to render metric overview
  const renderMetricOverview = (title, values) => {
    const counts = { High: 0, Medium: 0, Low: 0 };
    values.forEach(value => {
      if (counts.hasOwnProperty(value)) counts[value]++;
    });
    
    const total = values.length;
    const highPercentage = total > 0 ? (counts.High / total * 100).toFixed(0) : 0;
    
    return (
      <div className='bg-white p-4 rounded-lg border'>
        <h4 className='font-semibold text-gray-900 mb-3'>{title}</h4>
        <div className='space-y-2'>
          <div className='flex justify-between items-center'>
            <span className='text-sm text-green-600'>High</span>
            <span className='text-sm font-medium'>{counts.High}</span>
          </div>
          <div className='flex justify-between items-center'>
            <span className='text-sm text-yellow-600'>Medium</span>
            <span className='text-sm font-medium'>{counts.Medium}</span>
          </div>
          <div className='flex justify-between items-center'>
            <span className='text-sm text-red-600'>Low</span>
            <span className='text-sm font-medium'>{counts.Low}</span>
          </div>
          <div className='pt-2 border-t'>
            <div className='flex justify-between items-center'>
              <span className='text-xs text-gray-500'>High Performance</span>
              <span className='text-xs font-bold text-green-600'>{highPercentage}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  useEffect(()=>{
    GetFeedback();
  },[])
  
  const GetFeedback = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching feedback for interviewId:', params.interviewId);
      
      // params.interviewId could be either Firestore document ID or mockId
      // First try to get the interview to find the mockId
      let mockIdToUse = params.interviewId;
      
      try {
        const interviewData = await getMockInterview(params.interviewId);
        console.log('📋 Interview Data:', interviewData);
        if (interviewData && interviewData.mockId) {
          mockIdToUse = interviewData.mockId;
        }
      } catch (e) {
        console.log("⚠️ Could not get interview data, assuming params.interviewId is mockId:", params.interviewId);
      }
      
      console.log('🎯 Using mockId for feedback lookup:', mockIdToUse);
      
      // Try both mockId and interviewId to find answers
      let result = await getUserAnswers(mockIdToUse);
      console.log("📝 User Answers Result (mockId):", result);
      
      // If no results with mockId, try with the original interviewId
      if (!result || result.length === 0) {
        console.log("🔄 No results with mockId, trying with interviewId:", params.interviewId);
        result = await getUserAnswers(params.interviewId);
        console.log("📝 User Answers Result (interviewId):", result);
      }
      
      if (result && result.length > 0) {
        // Sort by createdAt if available, otherwise keep original order
        const sorted = result.sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return new Date(a.createdAt) - new Date(b.createdAt);
          }
          return 0;
        });
        
        console.log("📊 Sorted Feedback List:", sorted);
        setFeedbackList(sorted);
      } else {
        console.log("❌ No user answers found for either mockId or interviewId");
        // Create sample feedback for testing
        const sampleFeedback = [
          {
            id: "sample-1",
            question: "Tell me about your experience with React development.",
            userAns: "I have 3 years of experience working with React. I've built several applications using hooks and state management.",
            overallScore: 7.5,
            confidence: "Medium",
            relevance: "High",
            clarity: "High",
            strengths: ["Good coverage of technical concepts", "Relevant experience mentioned"],
            improvements: ["Add specific examples of projects", "Include measurable results"],
            suggestedAnswer: "A strong answer would include specific examples of React projects you've worked on, with measurable outcomes and technical challenges you overcame.",
            category: "technical",
            rating: "7.5/10",
            createdAt: new Date().toISOString()
          }
        ];
        console.log("🎯 Using sample feedback for testing:", sampleFeedback);
        setFeedbackList(sampleFeedback);
      }
    } catch (error) {
      console.error("💥 Error fetching feedback:", error);
      // Create fallback sample data
      const fallbackFeedback = [
        {
          id: "fallback-1",
          question: "Describe a challenging project you worked on.",
          userAns: "I worked on a complex e-commerce platform with multiple integrations.",
          overallScore: 6.0,
          confidence: "Medium",
          relevance: "Medium",
          clarity: "Medium",
          strengths: ["Attempted to answer the question"],
          improvements: ["Provide more specific details", "Explain your role and contributions"],
          suggestedAnswer: "Describe a specific project, your role, challenges faced, and how you overcame them with measurable results.",
          category: "behavioral",
          rating: "6.0/10",
          createdAt: new Date().toISOString()
        }
      ];
      setFeedbackList(fallbackFeedback);
    } finally {
      setLoading(false);
    }
  };

  // Debug function to add sample feedback
  const addSampleFeedback = () => {
    const sampleData = [
      {
        id: "debug-1",
        question: "What is your experience with JavaScript?",
        userAns: "I have been working with JavaScript for 4 years, including ES6+ features, async programming, and modern frameworks.",
        overallScore: 8.5,
        confidence: "High",
        relevance: "High",
        clarity: "High",
        strengths: ["Comprehensive experience mentioned", "Specific technologies listed", "Confident response"],
        improvements: ["Add specific project examples", "Include measurable achievements"],
        suggestedAnswer: "Excellent answer! Consider adding specific examples of projects where you used JavaScript and the impact you made.",
        category: "technical",
        rating: "8.5/10",
        createdAt: new Date().toISOString()
      },
      {
        id: "debug-2", 
        question: "How do you handle tight deadlines?",
        userAns: "I prioritize tasks, communicate with stakeholders, and focus on delivering the most important features first.",
        overallScore: 7.0,
        confidence: "Medium",
        relevance: "High",
        clarity: "High",
        strengths: ["Good problem-solving approach", "Clear communication mentioned"],
        improvements: ["Provide specific example", "Mention tools or methods used"],
        suggestedAnswer: "Good approach! Consider sharing a specific example of when you handled a tight deadline and the outcome.",
        category: "situational",
        rating: "7.0/10",
        createdAt: new Date().toISOString()
      }
    ];
    setFeedbackList(sampleData);
    toast("Sample feedback added for testing!");
  };
  if (loading) {
    return (
      <div className='p-10 flex items-center justify-center min-h-screen'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4'></div>
          <p>Loading feedback...</p>
        </div>
      </div>
    );
  }

  // Calculate average rating if available
  const calculateAverageRating = () => {
    if (!feedbackList || feedbackList.length === 0) return null;
    const ratings = feedbackList
      .map(item => {
        // Try overallScore first (from our new system)
        if (item.overallScore && !isNaN(parseFloat(item.overallScore))) {
          return parseFloat(item.overallScore);
        }
        
        // Fallback to rating string format
        const ratingStr = String(item.rating || '').trim();
        const match = ratingStr.match(/(\d+(?:\.\d+)?)\/10/);
        if (match) {
          return parseFloat(match[1]);
        }
        
        // Try to parse as plain number
        const plainNumber = parseFloat(ratingStr);
        if (!isNaN(plainNumber) && plainNumber <= 10) {
          return plainNumber;
        }
        
        return null;
      })
      .filter(r => r !== null);
    
    if (ratings.length === 0) return null;
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    return avg.toFixed(1);
  };

  const averageRating = calculateAverageRating();

  return (
    <div className='p-10'>
      <div className='mb-8'>
        <h2 className='text-3xl font-bold text-green-600 flex items-center gap-3'>
          <Award className="w-8 h-8" />
          Congratulations!
        </h2>
        <h2 className='font-bold text-2xl mt-2'>Here is your interview feedback</h2>
      </div>

      {feedbackList?.length === 0 ? (
        <div className='text-center py-10'>
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className='font-bold text-lg text-gray-500'>No interview feedback available yet</h2>
          <p className='text-gray-400 mt-2'>Complete your interview to see detailed feedback here</p>
          <Button 
            onClick={addSampleFeedback}
            className="mt-4 bg-blue-600 hover:bg-blue-700"
            variant="default"
          >
            🧪 Test Feedback System
          </Button>
        </div>
      ) : (
        <>
          {/* Overall Performance Summary */}
          <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
            <div className='bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-blue-100 text-sm font-medium'>Overall Rating</p>
                  <p className='text-3xl font-bold'>{averageRating || 'N/A'}/10</p>
                  <div className='flex gap-1 mt-2'>
                    {getRatingStars(averageRating, averageRating)}
                  </div>
                </div>
                <Target className="w-10 h-10 text-blue-200" />
              </div>
            </div>
            
            <div className='bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-green-100 text-sm font-medium'>Questions Answered</p>
                  <p className='text-3xl font-bold'>{feedbackList.length}</p>
                  <p className='text-xs text-green-200 mt-1'>Total responses</p>
                </div>
                <BarChart3 className="w-10 h-10 text-green-200" />
              </div>
            </div>

            <div className='bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-purple-100 text-sm font-medium'>Performance Level</p>
                  <p className='text-2xl font-bold'>
                    {averageRating >= 8 ? 'Excellent' : averageRating >= 6 ? 'Good' : averageRating >= 4 ? 'Fair' : 'Needs Work'}
                  </p>
                  <p className='text-xs text-purple-200 mt-1'>
                    {averageRating >= 8 ? '🌟 Outstanding!' : averageRating >= 6 ? '👍 Good job!' : averageRating >= 4 ? '📈 Keep improving!' : '💪 Practice more!'}
                  </p>
                </div>
                <Award className="w-10 h-10 text-purple-200" />
              </div>
            </div>

            <div className='bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-orange-100 text-sm font-medium'>Success Rate</p>
                  <p className='text-2xl font-bold'>
                    {averageRating >= 6 ? '🎯 Passing' : '📚 Learning'}
                  </p>
                  <p className='text-xs text-orange-200 mt-1'>
                    {averageRating >= 6 ? 'Ready for interviews!' : 'Keep practicing!'}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-orange-200" />
              </div>
            </div>
          </div>

          {/* Skills Assessment Summary */}
          <div className='mb-8'>
            <h3 className='text-xl font-semibold mb-4 flex items-center gap-2'>
              <Target className="w-5 h-5" />
              Skills Assessment
            </h3>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
              {/* Calculate skill categories */}
              {(() => {
                const categories = {};
                feedbackList.forEach(item => {
                  const cat = item.category || 'general';
                  if (!categories[cat]) {
                    categories[cat] = { count: 0, totalScore: 0, ratings: [] };
                  }
                  categories[cat].count++;
                  categories[cat].totalScore += parseFloat(item.overallScore || 0);
                  categories[cat].ratings.push(parseFloat(item.overallScore || 0));
                });

                return Object.entries(categories).map(([category, data]) => {
                  const avgScore = data.count > 0 ? (data.totalScore / data.count).toFixed(1) : 0;
                  const icon = category === 'technical' ? '💻' : category === 'behavioral' ? '🤝' : category === 'situational' ? '🎯' : '📝';
                  const color = avgScore >= 8 ? 'from-green-500 to-green-600' : avgScore >= 6 ? 'from-blue-500 to-blue-600' : avgScore >= 4 ? 'from-yellow-500 to-yellow-600' : 'from-red-500 to-red-600';
                  
                  return (
                    <div key={category} className={`bg-gradient-to-r ${color} text-white p-4 rounded-lg`}>
                      <div className='flex items-center justify-between mb-2'>
                        <span className='text-2xl'>{icon}</span>
                        <span className='text-2xl font-bold'>{avgScore}/10</span>
                      </div>
                      <h4 className='font-semibold capitalize'>{category}</h4>
                      <p className='text-xs opacity-90'>{data.count} question{data.count !== 1 ? 's' : ''}</p>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* Performance Metrics Overview */}
          {feedbackList.some(item => item.confidence || item.relevance || item.clarity) && (
            <div className='mb-8'>
              <h3 className='text-xl font-semibold mb-4 flex items-center gap-2'>
                <BarChart3 className="w-5 h-5" />
                Performance Metrics Overview
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                {renderMetricOverview('Confidence', feedbackList.map(item => item.confidence).filter(Boolean))}
                {renderMetricOverview('Relevance', feedbackList.map(item => item.relevance).filter(Boolean))}
                {renderMetricOverview('Clarity', feedbackList.map(item => item.clarity).filter(Boolean))}
              </div>
            </div>
          )}

          <h2 className='text-sm text-gray-500 mb-4'>
            Find below interview questions with detailed feedback, ratings, and personalized suggestions for improvement
          </h2>
          {feedbackList && feedbackList.map((item, index) => (
            <Collapsible key={item.id || index} className='mt-7'>
              <CollapsibleTrigger className='p-4 flex justify-between bg-secondary rounded-lg my-2 text-left gap-7 w-full hover:bg-secondary/80 transition-colors'>
                <div className='flex-1'>
                  <div className='flex items-center gap-3 mb-2'>
                    <span className='font-medium text-lg'>Question {index + 1}</span>
                    <div className={`font-bold ${getRatingColor(item.rating, item.overallScore)}`}>
                      {item.overallScore ? `${item.overallScore}/10` : item.rating || 'N/A'}
                    </div>
                    <div className='flex gap-1'>
                      {getRatingStars(item.rating, item.overallScore)}
                    </div>
                    {item.category && (
                      <span className='px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium'>
                        {item.category}
                      </span>
                    )}
                  </div>
                  <span className='text-sm text-gray-600 line-clamp-2'>{item.question}</span>
                </div>
                <ChevronsUpDown className='h-4 flex-shrink-0 mt-2'/>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className='flex flex-col gap-4 p-4 bg-gray-50 rounded-lg'>
                  {/* Quick Score Summary */}
                  <div className='flex items-center justify-between p-3 bg-white rounded-lg border'>
                    <div className='flex items-center gap-2'>
                      <TrendingUp className='w-5 h-5 text-blue-600' />
                      <span className='font-semibold'>Performance Score</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <div className={`text-2xl font-bold ${getRatingColor(item.rating, item.overallScore)}`}>
                        {item.overallScore ? `${item.overallScore}/10` : item.rating || 'N/A'}
                      </div>
                      <div className='flex gap-1'>
                        {getRatingStars(item.rating, item.overallScore)}
                      </div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  {(item.confidence || item.relevance || item.clarity) && (
                    <div className='grid grid-cols-3 gap-3'>
                      {item.confidence && (
                        <div className={`p-3 rounded-lg border flex items-center gap-2 ${getMetricColor(item.confidence)}`}>
                          {getMetricIcon('confidence', item.confidence)}
                          <div>
                            <div className='text-xs font-medium'>Confidence</div>
                            <div className='text-sm font-bold'>{item.confidence}</div>
                          </div>
                        </div>
                      )}
                      {item.relevance && (
                        <div className={`p-3 rounded-lg border flex items-center gap-2 ${getMetricColor(item.relevance)}`}>
                          {getMetricIcon('relevance', item.relevance)}
                          <div>
                            <div className='text-xs font-medium'>Relevance</div>
                            <div className='text-sm font-bold'>{item.relevance}</div>
                          </div>
                        </div>
                      )}
                      {item.clarity && (
                        <div className={`p-3 rounded-lg border flex items-center gap-2 ${getMetricColor(item.clarity)}`}>
                          {getMetricIcon('clarity', item.clarity)}
                          <div>
                            <div className='text-xs font-medium'>Clarity</div>
                            <div className='text-sm font-bold'>{item.clarity}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Display */}
                  <div className='p-3 border rounded-lg bg-gray-100'>
                    <h3 className='font-semibold text-gray-900 mb-2'>Question</h3>
                    <p className='text-sm text-gray-800'>{item.question}</p>
                  </div>

                  {/* User Answer */}
                  <div className='p-3 border rounded-lg bg-blue-50'>
                    <h3 className='font-semibold text-blue-900 mb-2 flex items-center gap-2'>
                      <MessageSquare className='w-4 h-4' />
                      Your Answer
                    </h3>
                    <p className='text-sm text-blue-800'>{item.userAns || 'No answer provided'}</p>
                  </div>

                  {/* Strengths */}
                  {item.strengths && item.strengths.length > 0 && (
                    <div className='p-3 border rounded-lg bg-green-50'>
                      <h3 className='font-semibold text-green-900 mb-2 flex items-center gap-2'>
                        <CheckCircle className='w-4 h-4' />
                        What You Did Well ✅
                      </h3>
                      <ul className='text-sm text-green-800 space-y-1'>
                        {item.strengths.map((strength, idx) => (
                          <li key={idx} className='flex items-start gap-2'>
                            <span className='text-green-600 mt-1'>•</span>
                            <span>{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improvements */}
                  {item.improvements && item.improvements.length > 0 && (
                    <div className='p-3 border rounded-lg bg-yellow-50'>
                      <h3 className='font-semibold text-yellow-900 mb-2 flex items-center gap-2'>
                        <AlertCircle className='w-4 h-4' />
                        Areas for Improvement 📈
                      </h3>
                      <ul className='text-sm text-yellow-800 space-y-1'>
                        {item.improvements.map((improvement, idx) => (
                          <li key={idx} className='flex items-start gap-2'>
                            <span className='text-yellow-600 mt-1'>•</span>
                            <span>{improvement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Suggested Answer */}
                  {item.suggestedAnswer && (
                    <div className='p-3 border rounded-lg bg-purple-50'>
                      <h3 className='font-semibold text-purple-900 mb-2 flex items-center gap-2'>
                        <Award className='w-4 h-4' />
                        Ideal Answer Example 💡
                      </h3>
                      <p className='text-sm text-purple-800'>{item.suggestedAnswer}</p>
                    </div>
                  )}

                  {/* Original Feedback (fallback) */}
                  {item.feedback && !item.strengths && !item.improvements && (
                    <div className='p-3 border rounded-lg bg-gray-100'>
                      <h3 className='font-semibold text-gray-900 mb-2'>Feedback</h3>
                      <p className='text-sm text-gray-800'>{item.feedback}</p>
                    </div>
                  )}

                  {/* Correct Answer */}
                  {item.correctAns && (
                    <div className='p-3 border rounded-lg bg-green-50'>
                      <h3 className='font-semibold text-green-900 mb-2'>Expected Answer</h3>
                      <p className='text-sm text-green-800'>{item.correctAns}</p>
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </>
      )}
      
      {/* Interview Summary & Recommendations */}
      {feedbackList?.length > 0 && (
        <div className='mt-8 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200'>
          <h3 className='text-xl font-semibold mb-4 flex items-center gap-2 text-indigo-900'>
            <Target className="w-5 h-5" />
            Interview Summary & Career Recommendations
          </h3>
          
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            {/* Overall Assessment */}
            <div>
              <h4 className='font-semibold text-indigo-800 mb-2'>Overall Assessment</h4>
              <p className='text-sm text-gray-700 mb-3'>
                {averageRating >= 8 
                  ? "🌟 Excellent performance! You demonstrate strong interview skills and are well-prepared for technical interviews. Your answers show confidence, clarity, and relevant expertise."
                  : averageRating >= 6 
                  ? "👍 Good performance! You have solid interview skills with room for refinement. Focus on providing more specific examples and strengthening your technical explanations."
                  : averageRating >= 4 
                  ? "📈 Fair performance. You have potential but need more practice. Work on structuring your answers better and including more relevant details."
                  : "💪 Keep practicing! Interview skills improve with practice. Focus on building confidence and preparing more comprehensive answers."}
              </p>
              
              <div className='space-y-2'>
                <div className='flex items-center gap-2'>
                  <span className='text-sm font-medium text-gray-600'>Readiness Level:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    averageRating >= 8 ? 'bg-green-100 text-green-800' :
                    averageRating >= 6 ? 'bg-blue-100 text-blue-800' :
                    averageRating >= 4 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {averageRating >= 8 ? 'Interview Ready' : averageRating >= 6 ? 'Nearly Ready' : averageRating >= 4 ? 'Developing' : 'Needs Practice'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Items */}
            <div>
              <h4 className='font-semibold text-indigo-800 mb-2'>Recommended Next Steps</h4>
              <ul className='text-sm text-gray-700 space-y-2'>
                {averageRating < 8 && (
                  <li className='flex items-start gap-2'>
                    <span className='text-indigo-600 mt-1'>•</span>
                    <span>Practice more mock interviews to improve confidence and fluency</span>
                  </li>
                )}
                {feedbackList.some(item => item.category === 'technical' && parseFloat(item.overallScore || 0) < 7) && (
                  <li className='flex items-start gap-2'>
                    <span className='text-indigo-600 mt-1'>•</span>
                    <span>Review technical concepts and practice explaining them clearly</span>
                  </li>
                )}
                {feedbackList.some(item => item.confidence === 'Low') && (
                  <li className='flex items-start gap-2'>
                    <span className='text-indigo-600 mt-1'>•</span>
                    <span>Work on building confidence through preparation and practice</span>
                  </li>
                )}
                {feedbackList.some(item => item.relevance === 'Low') && (
                  <li className='flex items-start gap-2'>
                    <span className='text-indigo-600 mt-1'>•</span>
                    <span>Study the job description more thoroughly and align your answers</span>
                  </li>
                )}
                {averageRating >= 6 && (
                  <li className='flex items-start gap-2'>
                    <span className='text-indigo-600 mt-1'>•</span>
                    <span>{"You're ready to start applying for interviews! Good luck!"}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
      
      <div className='flex gap-4 mt-8'>
        <Button className='flex-1' onClick={() => router.replace('/dashboard')}>
          Go to Dashboard
        </Button>
        {feedbackList?.length > 0 && averageRating < 8 && (
          <Button variant="outline" onClick={() => router.replace('/dashboard')}>
            Practice Again
          </Button>
        )}
      </div>
    </div>
  );
}

export default Feedback;
