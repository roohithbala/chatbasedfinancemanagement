const natural = require('natural');
const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

class AIService {
  constructor() {
    this.emotionKeywords = {
      happy: ['happy', 'excited', 'great', 'wonderful', 'pleased', 'satisfied'],
      stressed: ['stressed', 'worried', 'anxious', 'nervous', 'concerned'],
      neutral: ['okay', 'fine', 'normal', 'regular'],
      concerned: ['concerned', 'unsure', 'doubtful', 'uncertain'],
      confident: ['confident', 'sure', 'certain', 'positive']
    };

    this.financialKeywords = {
      positive: ['save', 'invest', 'profit', 'earn', 'gain', 'increase'],
      negative: ['spend', 'debt', 'loss', 'expensive', 'cost', 'decrease'],
      neutral: ['pay', 'transfer', 'split', 'share', 'budget']
    };
  }

  analyzeEmotion(text) {
    const words = tokenizer.tokenize(text.toLowerCase());
    const emotionScores = {};

    Object.keys(this.emotionKeywords).forEach(emotion => {
      const keywords = this.emotionKeywords[emotion];
      const score = words.reduce((count, word) => {
        return count + (keywords.includes(word) ? 1 : 0);
      }, 0);
      emotionScores[emotion] = score;
    });

    const dominantEmotion = Object.entries(emotionScores)
      .reduce((max, [emotion, score]) => {
        return score > max.score ? { emotion, score } : max;
      }, { emotion: 'neutral', score: 0 });

    return dominantEmotion.emotion;
  }

  analyzeFinancialContext(text) {
    const words = tokenizer.tokenize(text.toLowerCase());
    let financialSentiment = 'neutral';
    let isFinanceRelated = false;

    const scores = {
      positive: 0,
      negative: 0,
      neutral: 0
    };

    words.forEach(word => {
      Object.keys(this.financialKeywords).forEach(sentiment => {
        if (this.financialKeywords[sentiment].includes(word)) {
          scores[sentiment]++;
          isFinanceRelated = true;
        }
      });
    });

    if (scores.positive > scores.negative) {
      financialSentiment = 'positive';
    } else if (scores.negative > scores.positive) {
      financialSentiment = 'negative';
    }

    return {
      isFinanceRelated,
      sentiment: financialSentiment
    };
  }

  generateFinancialInsights(spendingPatterns, emotionalHistory) {
    const insights = [];

    // Analyze spending trends
    const categories = Array.from(spendingPatterns.categories.entries());
    const sortedCategories = categories.sort((a, b) => b[1] - a[1]);

    // Top spending categories
    insights.push({
      type: 'spending_pattern',
      message: `Your top spending category is ${sortedCategories[0][0]} (${sortedCategories[0][1]}).`
    });

    // Monthly average comparison
    const monthlyAverage = spendingPatterns.monthlyAverage;
    if (monthlyAverage) {
      insights.push({
        type: 'monthly_average',
        message: `Your monthly average spending is ${monthlyAverage}.`
      });
    }

    // Emotional correlation
    const recentEmotions = emotionalHistory
      .filter(e => e.relatedToFinance)
      .slice(-5);
    
    const dominantEmotion = this.findDominantEmotion(recentEmotions);
    if (dominantEmotion) {
      insights.push({
        type: 'emotional_insight',
        message: this.generateEmotionalAdvice(dominantEmotion)
      });
    }

    return insights;
  }

  findDominantEmotion(emotions) {
    const counts = emotions.reduce((acc, { state }) => {
      acc[state] = (acc[state] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .reduce((max, [emotion, count]) => {
        return count > max.count ? { emotion, count } : max;
      }, { emotion: null, count: 0 }).emotion;
  }

  generateEmotionalAdvice(emotion) {
    const advice = {
      stressed: "I notice you've been feeling stressed about finances. Consider setting up a budget review session.",
      happy: "Your positive approach to finances is great! Keep maintaining these good habits.",
      concerned: "Let's review your financial goals and create a clear plan to help ease your concerns.",
      confident: "Your confidence is well-founded! Your financial decisions have been strategic.",
      neutral: "Maintaining a balanced approach to finances is good. Consider setting new financial goals."
    };

    return advice[emotion] || "Let's continue monitoring your financial patterns.";
  }

  analyzeBillSplittingFairness(bill, participants) {
    const totalAmount = bill.amount;
    const splits = bill.splitBetween;
    const averageShare = totalAmount / participants.length;

    return splits.map(split => {
      const deviation = Math.abs(split.amount - averageShare);
      const deviationPercentage = (deviation / averageShare) * 100;

      return {
        userId: split.user,
        amount: split.amount,
        isBalanced: deviationPercentage <= 10,
        deviationPercentage
      };
    });
  }
}

module.exports = new AIService();
