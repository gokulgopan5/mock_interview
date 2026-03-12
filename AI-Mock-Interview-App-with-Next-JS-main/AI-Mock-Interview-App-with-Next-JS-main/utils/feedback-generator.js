// Enhanced feedback generation system for AI mock interviews

export class FeedbackGenerator {
  constructor() {
    this.ratingCriteria = {
      technical: {
        weight: 0.4,
        aspects: ['accuracy', 'depth', 'problem_solving']
      },
      communication: {
        weight: 0.3,
        aspects: ['clarity', 'confidence', 'structure']
      },
      relevance: {
        weight: 0.3,
        aspects: ['job_fit', 'experience_match', 'skill_relevance']
      }
    };
  }

  // Analyze user answer and generate comprehensive feedback
  generateFeedback(userAnswer, correctAnswer, question, jobContext = {}) {
    const analysis = this.analyzeAnswer(userAnswer, correctAnswer, question, jobContext);
    const rating = this.calculateRating(analysis);
    const feedback = this.generateDetailedFeedback(analysis, rating);
    
    return {
      ...feedback,
      overallScore: rating.overall,
      confidence: analysis.confidence.level,
      relevance: analysis.relevance.level,
      clarity: analysis.clarity.level,
      strengths: analysis.strengths,
      improvements: analysis.improvements,
      suggestedAnswer: this.generateSuggestedAnswer(question, jobContext),
      category: this.categorizeQuestion(question)
    };
  }

  // Analyze different aspects of the answer
  analyzeAnswer(userAnswer, correctAnswer, question, jobContext) {
    const userText = userAnswer.toLowerCase();
    const correctText = correctAnswer.toLowerCase();
    
    return {
      technical: this.analyzeTechnicalAspect(userAnswer, correctAnswer, question),
      communication: this.analyzeCommunication(userAnswer),
      relevance: this.analyzeRelevance(userAnswer, question, jobContext),
      confidence: this.analyzeConfidence(userAnswer),
      clarity: this.analyzeClarity(userAnswer)
    };
  }

  // Analyze technical accuracy and depth
  analyzeTechnicalAspect(userAnswer, correctAnswer, question) {
    const technicalKeywords = this.extractTechnicalKeywords(correctAnswer);
    const userKeywords = this.extractTechnicalKeywords(userAnswer);
    
    const keywordMatch = this.calculateKeywordMatch(technicalKeywords, userKeywords);
    const answerLength = userAnswer.length;
    const hasExamples = /\b(example|for instance|such as|like)\b/i.test(userAnswer);
    
    let score = 0.3; // Base score instead of 0
    let strengths = [];
    let improvements = [];

    // Keyword matching (40% weight)
    score += keywordMatch * 0.4;
    if (keywordMatch > 0.5) {
      strengths.push('Good coverage of technical concepts');
    } else if (keywordMatch < 0.3) {
      improvements.push('Include more relevant technical keywords and concepts');
    }

    // Answer depth (30% weight)
    if (answerLength > 150) {
      score += 0.3;
      strengths.push('Provided detailed explanation');
    } else if (answerLength < 80) {
      improvements.push('Elaborate more on your answer');
    } else {
      score += 0.2;
    }

    // Examples (30% weight)
    if (hasExamples) {
      score += 0.3;
      strengths.push('Used practical examples to illustrate points');
    } else {
      score += 0.15; // Give partial credit
      improvements.push('Include specific examples from your experience');
    }

    // Ensure score doesn't exceed 1.0
    score = Math.min(score, 1.0);

    return { score, strengths, improvements };
  }

  // Analyze communication quality
  analyzeCommunication(userAnswer) {
    const sentences = userAnswer.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
    
    const hasStructure = /\b(first|second|finally|additionally|however|therefore)\b/i.test(userAnswer);
    const fillerWords = (userAnswer.match(/\b(um|uh|like|you know|basically)\b/gi) || []).length;
    
    let score = 0.6; // Higher base score
    let strengths = [];
    let improvements = [];

    // Structure
    if (hasStructure) {
      score += 0.2;
      strengths.push('Well-structured answer with clear flow');
    } else {
      improvements.push('Use transition words to improve structure');
    }

    // Filler words penalty
    if (fillerWords < 2) {
      score += 0.2;
      strengths.push('Minimal use of filler words');
    } else if (fillerWords > 5) {
      score -= 0.1;
      improvements.push('Reduce use of filler words (um, uh, like)');
    }

    // Ensure score is within bounds
    score = Math.max(0.2, Math.min(1.0, score));

    return { score, strengths, improvements };
  }

  // Analyze relevance to job role
  analyzeRelevance(userAnswer, question, jobContext) {
    const jobKeywords = jobContext.skills ? jobContext.skills.toLowerCase().split(',') : [];
    const userText = userAnswer.toLowerCase();
    
    let relevanceScore = 0.6; // Higher base score
    let matchedSkills = 0;
    
    jobKeywords.forEach(skill => {
      if (userText.includes(skill.trim())) {
        matchedSkills++;
      }
    });
    
    if (jobKeywords.length > 0) {
      relevanceScore = 0.4 + (matchedSkills / jobKeywords.length) * 0.6; // Scale between 0.4 and 1.0
    }
    
    const level = relevanceScore > 0.7 ? 'High' : relevanceScore > 0.5 ? 'Medium' : 'Low';
    
    return {
      score: relevanceScore,
      level,
      strengths: relevanceScore > 0.6 ? ['Answer aligns well with job requirements'] : [],
      improvements: relevanceScore < 0.5 ? ['Connect your answer more to the specific job requirements'] : []
    };
  }

  // Analyze confidence level
  analyzeConfidence(userAnswer) {
    const confidentPhrases = /\b(I believe|I'm confident|in my experience|I successfully|I achieved)\b/gi;
    const hesitantPhrases = /\b(I think|maybe|perhaps|I'm not sure|possibly)\b/gi;
    
    const confidentCount = (userAnswer.match(confidentPhrases) || []).length;
    const hesitantCount = (userAnswer.match(hesitantPhrases) || []).length;
    
    let score = 0.5;
    if (confidentCount > hesitantCount) {
      score = Math.min(0.9, 0.5 + confidentCount * 0.1);
    } else if (hesitantCount > confidentCount) {
      score = Math.max(0.2, 0.5 - hesitantCount * 0.1);
    }
    
    const level = score > 0.7 ? 'High' : score > 0.4 ? 'Medium' : 'Low';
    
    return {
      score,
      level,
      strengths: score > 0.7 ? ['Demonstrates confidence in responses'] : [],
      improvements: score < 0.5 ? ['Speak more confidently about your experience'] : []
    };
  }

  // Analyze clarity of expression
  analyzeClarity(userAnswer) {
    const sentences = userAnswer.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(' ').length, 0) / sentences.length;
    
    // Ideal sentence length is 15-20 words
    let clarityScore = 1.0;
    if (avgSentenceLength > 25) {
      clarityScore -= 0.3;
    } else if (avgSentenceLength > 20) {
      clarityScore -= 0.1;
    } else if (avgSentenceLength < 10) {
      clarityScore -= 0.2;
    }
    
    const level = clarityScore > 0.7 ? 'High' : clarityScore > 0.4 ? 'Medium' : 'Low';
    
    return {
      score: clarityScore,
      level,
      strengths: clarityScore > 0.7 ? ['Clear and concise expression'] : [],
      improvements: clarityScore < 0.5 ? ['Use shorter, clearer sentences'] : []
    };
  }

  // Calculate overall rating
  calculateRating(analysis) {
    const technicalScore = analysis.technical.score * this.ratingCriteria.technical.weight;
    const communicationScore = analysis.communication.score * this.ratingCriteria.communication.weight;
    const relevanceScore = analysis.relevance.score * this.ratingCriteria.relevance.weight;
    
    const overall = Math.round((technicalScore + communicationScore + relevanceScore) * 10) / 10;
    
    return {
      overall,
      technical: technicalScore,
      communication: communicationScore,
      relevance: relevanceScore
    };
  }

  // Generate detailed feedback text
  generateDetailedFeedback(analysis, rating) {
    const allStrengths = [
      ...analysis.technical.strengths,
      ...analysis.communication.strengths,
      ...analysis.confidence.strengths,
      ...analysis.clarity.strengths
    ];
    
    const allImprovements = [
      ...analysis.technical.improvements,
      ...analysis.communication.improvements,
      ...analysis.confidence.improvements,
      ...analysis.clarity.improvements
    ];
    
    let feedback = `Overall Rating: ${rating.overall}/10\n\n`;
    
    if (allStrengths.length > 0) {
      feedback += "Strengths:\n";
      allStrengths.forEach((strength, index) => {
        feedback += `${index + 1}. ${strength}\n`;
      });
      feedback += "\n";
    }
    
    if (allImprovements.length > 0) {
      feedback += "Areas for Improvement:\n";
      allImprovements.forEach((improvement, index) => {
        feedback += `${index + 1}. ${improvement}\n`;
      });
    }
    
    return {
      feedback,
      rating: `${rating.overall}/10`,
      strengths: allStrengths,
      improvements: allImprovements
    };
  }

  // Extract technical keywords from text
  extractTechnicalKeywords(text) {
    const technicalWords = text.match(/\b([a-z]+(?:[A-Z][a-z]*)+)\b/g) || [];
    return [...new Set(technicalWords.map(word => word.toLowerCase()))];
  }

  // Calculate keyword match percentage
  calculateKeywordMatch(keywords1, keywords2) {
    if (keywords1.length === 0) return 0;
    const matches = keywords1.filter(keyword => keywords2.includes(keyword));
    return matches.length / keywords1.length;
  }

  // Generate suggested answer based on question and context
  generateSuggestedAnswer(question, jobContext) {
    // This would typically call an AI service like GPT
    // For now, return a template
    return "Based on the question and job requirements, a strong answer would include specific examples from your experience, demonstrate relevant technical skills, and show how your approach aligns with the company's needs.";
  }

  // Categorize question type
  categorizeQuestion(question) {
    const technicalKeywords = /\b(technical|programming|algorithm|code|database|system|architecture)\b/i;
    const behavioralKeywords = /\b(tell me about|describe|situation|experience|handle|deal with)\b/i;
    const situationalKeywords = /\b(what would you do|how would you|if you were|scenario)\b/i;
    
    if (technicalKeywords.test(question)) return 'technical';
    if (behavioralKeywords.test(question)) return 'behavioral';
    if (situationalKeywords.test(question)) return 'situational';
    return 'general';
  }
}

export default FeedbackGenerator;
