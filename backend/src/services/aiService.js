require('dotenv').config();

const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';

function buildPrompt(expenses, summary) {
  const expenseList = expenses
    .map(
      (e) =>
        `- ${e.date}: ${e.title} | ${e.category} | $${e.amount}${e.description ? ` | Note: ${e.description}` : ''}`
    )
    .join('\n');

  const categoryBreakdown = summary.byCategory
    .map((c) => `  ${c.category}: $${parseFloat(c.total).toFixed(2)} (${c.count} transactions)`)
    .join('\n');

  const monthlyBreakdown = summary.byMonth
    .map((m) => `  ${m.month}: $${parseFloat(m.total).toFixed(2)} (${m.count} transactions)`)
    .join('\n');

  return `You are a personal finance advisor AI. Analyze the following expense data and generate a detailed financial report.

EXPENSE DATA:
Total Spent: $${parseFloat(summary.total.total).toFixed(2)} across ${summary.total.count} transactions

Category Breakdown:
${categoryBreakdown}

Monthly Breakdown:
${monthlyBreakdown}

All Transactions:
${expenseList}

Please provide a comprehensive financial report with the following sections in JSON format:

{
  "overview": "A 2-3 sentence summary of overall spending",
  "patterns": [
    { "title": "pattern title", "description": "detailed description", "type": "warning|info|success" }
  ],
  "topCategories": [
    { "category": "name", "insight": "insight about this category spending", "percentage": number }
  ],
  "suggestions": [
    { "title": "suggestion title", "description": "actionable advice", "priority": "high|medium|low", "potentialSaving": "estimated saving amount or percentage" }
  ],
  "anomalies": [
    { "description": "unusual spending detected", "amount": number, "date": "date", "category": "category" }
  ],
  "monthlyTrend": "analysis of monthly spending trends",
  "budgetAdvice": "specific budget allocation advice based on the 50/30/20 rule or similar",
  "healthScore": { "score": number (1-100), "label": "Poor|Fair|Good|Excellent", "reason": "explanation" }
}

Respond with ONLY the JSON object, no markdown, no extra text.`;
}

async function generateWithGemini(expenses, summary) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = buildPrompt(expenses, summary);
  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}

async function generateWithOpenAI(expenses, summary) {
  const OpenAI = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const prompt = buildPrompt(expenses, summary);
  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
  });

  const text = completion.choices[0].message.content;
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}

async function generateInsights(expenses, summary) {
  if (!expenses || expenses.length === 0) {
    return {
      overview: 'No expense data available. Start adding expenses to get insights.',
      patterns: [],
      topCategories: [],
      suggestions: [
        {
          title: 'Add your first expense',
          description: 'Start tracking your expenses to receive personalized AI insights.',
          priority: 'high',
          potentialSaving: 'N/A',
        },
      ],
      anomalies: [],
      monthlyTrend: 'No data yet.',
      budgetAdvice: 'Add expenses to get budget advice.',
      healthScore: { score: 0, label: 'No Data', reason: 'No expenses recorded yet.' },
    };
  }

  if (AI_PROVIDER === 'openai') {
    return await generateWithOpenAI(expenses, summary);
  }
  return await generateWithGemini(expenses, summary);
}

module.exports = { generateInsights };
