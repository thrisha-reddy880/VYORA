
import Product from '../models/product.model.js';
import Sale from '../models/sale.model.js';
import Expense from '../models/expense.model.js';
import Customer from '../models/customer.model.js';
import Udhaar from '../models/udhaar.model.js';
import { generateAIResponse } from '../services/adaption.service.js';

export async function chatWithAssistant(req, res, next) {
  try {
    const { message, language = 'English' } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message',
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const businessId = req.businessId;

    const [
      products,
      sales,
      expenses,
      customerCount,
      udhaarRecords,
    ] = await Promise.all([
      Product.find({ businessId }).select('name category price stock lowStockAt unit'),
      Sale.find({ businessId, date: today }).select('amount quantity paymentMode'),
      Expense.find({ businessId, date: today }).select('amount category'),
      Customer.countDocuments({ businessId }),
      Udhaar.find({ businessId }).select('customer totalAmount paidAmount balance status'),
    ]);

    const dailySales = sales.reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    );

    const dailyExpenses = expenses.reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    );

    const businessData = {
      date: today,
      dailySales,
      dailyExpenses,
      estimatedProfit: dailySales - dailyExpenses,
      totalCustomers: customerCount,
      products,
      lowStockProducts: products.filter(
        (item) => item.stock <= item.lowStockAt
      ),
      udhaar: {
        outstandingBalance: udhaarRecords.reduce(
          (sum, item) => sum + Number(item.balance || 0), 0
        ),
        pendingRecords: udhaarRecords.filter(
          (item) => item.balance > 0
        ),
      },
    };

    const instructions = `
You are VYORA, an intelligent business assistant for Indian small businesses.
Answer in ${language}, using simple and friendly language.
You may understand Telugu, Hindi and English.
Use only the supplied business data to answer questions.
Never invent sales, expenses, stock, customers or financial figures.
If information is unavailable, clearly say so.
Give practical, concise business suggestions.
Do not claim that you have saved or changed a transaction.
For any transaction request, explain that owner confirmation is required.

LIVE BUSINESS DATA:
${JSON.stringify(businessData)}
`;

    const answer = await generateAIResponse(
      message.trim(),
      instructions
    );

    res.status(200).json({
      success: true,
      data: {
        answer,
        language,
      },
    });
  } catch (error) {
    next(error);
  }
}