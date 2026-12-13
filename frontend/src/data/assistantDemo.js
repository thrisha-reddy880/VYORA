/**
 * Copy for the AI Assistant demo.
 *
 * When the VYORA AI backend is connected (`POST /assistant/chat`), these replies
 * are never used. Until then the assistant answers with clearly labelled sample
 * answers built from the same numbers shown on the dashboard, so nothing here
 * pretends to be a live model response.
 */

import { formatCurrency, formatNumber } from '../utils/format.js'

export const LANGUAGES = [
  {
    code: 'en',
    label: 'English',
    native: 'English',
    speechCode: 'en-IN',
    placeholder: 'Ask about sales, stock, udhaar…',
  },
  {
    code: 'hi',
    label: 'Hindi',
    native: 'हिन्दी',
    speechCode: 'hi-IN',
    placeholder: 'बिक्री, स्टॉक या उधार के बारे में पूछें…',
  },
  {
    code: 'te',
    label: 'Telugu',
    native: 'తెలుగు',
    speechCode: 'te-IN',
    placeholder: 'అమ్మకాలు, స్టాక్ లేదా అప్పు గురించి అడగండి…',
  },
]

export const GREETINGS = {
  en: "Namaste! I'm the VYORA assistant. Ask me about today's sales, stock levels or pending udhaar — in English, Hindi or Telugu.",
  hi: 'नमस्ते! मैं VYORA सहायक हूँ। आज की बिक्री, स्टॉक या बकाया उधार के बारे में पूछिए — अंग्रेज़ी, हिन्दी या तेलुगु में।',
  te: 'నమస్తే! నేను VYORA సహాయకుడిని. ఈరోజు అమ్మకాలు, స్టాక్ లేదా బాకీ గురించి అడగండి — ఇంగ్లీష్, హిందీ లేదా తెలుగులో.',
}

export const SUGGESTED_QUESTIONS = {
  en: [
    'How much did I sell today?',
    'Which items are low in stock?',
    'What is my profit this week?',
    'Who has the highest udhaar?',
  ],
  hi: [
    'आज मैंने कितनी बिक्री की?',
    'कौन-से सामान स्टॉक में कम हैं?',
    'इस हफ़्ते मेरा मुनाफ़ा कितना है?',
    'सबसे ज़्यादा उधार किसका है?',
  ],
  te: [
    'ఈరోజు నా అమ్మకాలు ఎంత?',
    'ఏ సరుకులు స్టాక్‌లో తక్కువగా ఉన్నాయి?',
    'ఈ వారం నా లాభం ఎంత?',
    'ఎవరికి ఎక్కువ అప్పు ఉంది?',
  ],
}

const INTENTS = [
  {
    key: 'stock',
    patterns: [/stock/i, /inventory/i, /reorder/i, /स्टॉक/, /सामान/, /స్టాక్/, /సరుక/, /నిల్వ/],
  },
  {
    key: 'udhaar',
    patterns: [/udhaar/i, /udhar/i, /credit/i, /outstanding/i, /उधार/, /बकाया/, /అప్పు/, /బాకీ/],
  },
  {
    key: 'profit',
    patterns: [/profit/i, /margin/i, /earn/i, /मुनाफ़ा/, /मुनाफा/, /లాభం/, /మునాఫా/],
  },
  { key: 'expense', patterns: [/expense/i, /spend/i, /spent/i, /cost/i, /खर्च/, /ఖర్చు/] },
  { key: 'customer', patterns: [/customer/i, /ग्राहक/, /కస్టమర్/] },
  {
    key: 'sales',
    patterns: [/sale/i, /sell/i, /sold/i, /revenue/i, /turnover/i, /बिक्री/, /बेच/, /అమ్మక/, /అమ్మా/],
  },
]

function detectIntent(question = '') {
  const match = INTENTS.find((intent) => intent.patterns.some((pattern) => pattern.test(question)))
  return match?.key ?? 'fallback'
}

const listNames = (items) => items.map((item) => item.name).join(', ')

const TEMPLATES = {
  en: {
    sales: (m) =>
      `Today you made ${formatCurrency(m.todaySales)} from ${formatNumber(m.todaySaleCount)} bills. Yesterday's total was ${formatCurrency(m.yesterdaySales)}.`,
    stock: (m) =>
      `${formatNumber(m.lowStock.length)} products need restocking: ${listNames(m.lowStock.slice(0, 3))}. Reorder them before the evening rush.`,
    profit: (m) =>
      `This week's sales are ${formatCurrency(m.weekSales)} and expenses ${formatCurrency(m.weekExpenses)}, so your estimated profit is ${formatCurrency(m.weekProfit)}.`,
    expense: (m) =>
      `You spent ${formatCurrency(m.weekExpenses)} in the last 7 days. Stock purchases are usually your biggest cost, followed by transport and electricity.`,
    udhaar: (m) =>
      `${m.topUdhaar.name} has the highest pending udhaar at ${formatCurrency(m.topUdhaar.outstanding)}. Total outstanding from ${formatNumber(m.pendingCount)} customers is ${formatCurrency(m.totalOutstanding)}.`,
    customer: (m) =>
      `${formatNumber(m.pendingCount)} customers have udhaar pending, worth ${formatCurrency(m.totalOutstanding)} in total. ${m.topUdhaar.name} owes the most.`,
    fallback: () =>
      'I can help with sales, stock, expenses and udhaar. Try "How much did I sell today?" or "Which items are low in stock?"',
  },
  hi: {
    sales: (m) =>
      `आज आपने ${formatNumber(m.todaySaleCount)} बिलों से ${formatCurrency(m.todaySales)} कमाए। कल ${formatCurrency(m.yesterdaySales)} की बिक्री हुई थी।`,
    stock: (m) =>
      `${formatNumber(m.lowStock.length)} सामान जल्दी खत्म हो सकते हैं: ${listNames(m.lowStock.slice(0, 3))}। इन्हें दोबारा मँगवा लें।`,
    profit: (m) =>
      `इस हफ़्ते की बिक्री ${formatCurrency(m.weekSales)} और खर्च ${formatCurrency(m.weekExpenses)} है, इसलिए अनुमानित मुनाफ़ा ${formatCurrency(m.weekProfit)} है।`,
    expense: (m) =>
      `पिछले 7 दिनों में आपने ${formatCurrency(m.weekExpenses)} खर्च किए। सबसे बड़ा खर्च स्टॉक खरीद, ट्रांसपोर्ट और बिजली पर होता है।`,
    udhaar: (m) =>
      `सबसे ज़्यादा उधार ${m.topUdhaar.name} का है: ${formatCurrency(m.topUdhaar.outstanding)}। कुल ${formatNumber(m.pendingCount)} ग्राहकों का बकाया ${formatCurrency(m.totalOutstanding)} है।`,
    customer: (m) =>
      `${formatNumber(m.pendingCount)} ग्राहकों का उधार बाकी है, कुल ${formatCurrency(m.totalOutstanding)}। सबसे ज़्यादा ${m.topUdhaar.name} का है।`,
    fallback: () =>
      'मैं बिक्री, स्टॉक, खर्च और उधार में मदद कर सकता हूँ। पूछिए: "आज मैंने कितनी बिक्री की?"',
  },
  te: {
    sales: (m) =>
      `ఈరోజు ${formatNumber(m.todaySaleCount)} బిల్లుల ద్వారా ${formatCurrency(m.todaySales)} సంపాదించారు. నిన్న ${formatCurrency(m.yesterdaySales)} అమ్మకాలు జరిగాయి.`,
    stock: (m) =>
      `${formatNumber(m.lowStock.length)} సరుకులు త్వరలో అయిపోతాయి: ${listNames(m.lowStock.slice(0, 3))}. వాటిని మళ్లీ ఆర్డర్ చేయండి.`,
    profit: (m) =>
      `ఈ వారం అమ్మకాలు ${formatCurrency(m.weekSales)}, ఖర్చులు ${formatCurrency(m.weekExpenses)}, కాబట్టి అంచనా లాభం ${formatCurrency(m.weekProfit)}.`,
    expense: (m) =>
      `గత 7 రోజుల్లో ${formatCurrency(m.weekExpenses)} ఖర్చు చేశారు. ఎక్కువ ఖర్చు స్టాక్ కొనుగోలు, రవాణా, విద్యుత్‌పై ఉంటుంది.`,
    udhaar: (m) =>
      `అత్యధిక అప్పు ${m.topUdhaar.name} పేరుతో ${formatCurrency(m.topUdhaar.outstanding)} ఉంది. మొత్తం ${formatNumber(m.pendingCount)} కస్టమర్ల బాకీ ${formatCurrency(m.totalOutstanding)}.`,
    customer: (m) =>
      `${formatNumber(m.pendingCount)} కస్టమర్ల అప్పు బాకీగా ఉంది, మొత్తం ${formatCurrency(m.totalOutstanding)}. అందులో ${m.topUdhaar.name} ముందుంది.`,
    fallback: () =>
      'అమ్మకాలు, స్టాక్, ఖర్చులు, అప్పు గురించి సహాయం చేస్తాను. "ఈరోజు నా అమ్మకాలు ఎంత?" అని అడగండి.',
  },
}

/** Build a sample reply from live-on-screen numbers. */
export function buildDemoReply({ question, language = 'en', metrics }) {
  const intent = detectIntent(question)
  const templates = TEMPLATES[language] ?? TEMPLATES.en
  const template = templates[intent] ?? templates.fallback
  return template(metrics)
}
