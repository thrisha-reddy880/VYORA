
import Expense from '../models/expense.model.js';

export async function getExpenses(req, res, next) {
  try {
    const expenses = await Expense.find({
      businessId: req.businessId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: expenses,
    });
  } catch (error) {
    next(error);
  }
}

export async function createExpense(req, res, next) {
  try {
    const {
      id,
      date,
      time,
      category,
      amount,
      description,
      recordedBy,
    } = req.body;

    if (
      !category?.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid expense category and amount are required',
      });
    }

    const expense = await Expense.create({
      id: id || `expense-${Date.now()}`,
      businessId: req.businessId,
      date: date || new Date().toISOString().slice(0, 10),
      time: time || '',
      category: category.trim(),
      amount: Number(amount),
      description: description || '',
      recordedBy: recordedBy || 'Owner',
    });

    res.status(201).json({
      success: true,
      message: 'Expense recorded successfully',
      data: expense,
    });
  } catch (error) {
    next(error);
  }
}