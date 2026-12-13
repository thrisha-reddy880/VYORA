
import Product from '../models/product.model.js';
import Sale from '../models/sale.model.js';
import Expense from '../models/expense.model.js';
import Customer from '../models/customer.model.js';
import Udhaar from '../models/udhaar.model.js';

export async function getDashboardSummary(req, res, next) {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const businessId = req.businessId;

    const [
      products,
      todaySales,
      todayExpenses,
      customers,
      udhaarRecords,
      allSales,
    ] = await Promise.all([
      Product.find({ businessId }),
      Sale.find({ businessId, date: today }),
      Expense.find({ businessId, date: today }),
      Customer.countDocuments({ businessId }),
      Udhaar.find({ businessId }),
      Sale.find({ businessId }),
    ]);

    const dailySales = todaySales.reduce(
      (sum, sale) => sum + Number(sale.amount || 0), 0
    );

    const dailyExpenses = todayExpenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0), 0
    );

    const totalSales = allSales.reduce(
      (sum, sale) => sum + Number(sale.amount || 0), 0
    );

    const lowStockProducts = products.filter(
      (product) => product.stock <= product.lowStockAt
    );

    const outstandingUdhaar = udhaarRecords.reduce(
      (sum, record) => sum + Number(record.balance || 0), 0
    );

    res.status(200).json({
      success: true,
      data: {
        date: today,
        dailySales,
        dailyExpenses,
        estimatedProfit: dailySales - dailyExpenses,
        totalSales,
        totalProducts: products.length,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        totalCustomers: customers,
        outstandingUdhaar,
        pendingUdhaarCount: udhaarRecords.filter(
          (record) => record.balance > 0
        ).length,
      },
    });
  } catch (error) {
    next(error);
  }
}