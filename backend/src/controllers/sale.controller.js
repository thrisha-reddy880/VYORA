import mongoose from 'mongoose';
import Sale from '../models/sale.model.js';
import Product from '../models/product.model.js';
export async function getSales(req, res, next) {
try {
    const sales = await Sale.find({
    businessId: req.businessId,
    }).sort({ createdAt: -1 });
    res.status(200).json({
    success: true,
    data: sales,
    });
} catch (error) {
    next(error);
}
}
export async function createSale(req, res, next) {
const session = await mongoose.startSession();
try {
    const {
    id,
    items,
    date,
    time,
    customerId,
    customer,
    paymentMode,
    quantity,
    amount,
    status,
    } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
        success: false,
        message: 'At least one sale item is required',
    });
    }
    let createdSale;
    await session.withTransaction(async () => {
    for (const item of items) {
        const qty = Number(item.qty);
        if (!Number.isInteger(qty) || qty < 1) {
        throw new Error('Invalid product quantity');
        }
        const product = await Product.findOneAndUpdate(
        {
            id: item.productId,
            businessId: req.businessId,
            stock: { $gte: qty },
        },
        {
            $inc: { stock: -qty },
        },
        {
            new: true,
            session,
        }
        );
        if (!product) {
        throw new Error(
            `Product not found or insufficient stock: ${item.name}`
        );
        }
    }
    const [sale] = await Sale.create(
        [{
        id: id || `sale-${Date.now()}`,
        businessId: req.businessId,
        items,
        date: date || new Date().toISOString().slice(0, 10),
        time: time || '',
        customerId: customerId || '',
        customer: customer || 'Walk-in customer',
        paymentMode: paymentMode || 'Cash',
        quantity: Number(quantity),
        amount: Number(amount),
        status: status || 'Completed',
        }],
        { session }
    );
    createdSale = sale;
    });
    res.status(201).json({
    success: true,
    message: 'Sale recorded and stock updated successfully',
    data: createdSale,
    });
} catch (error) {
    next(error);
} finally {
    await session.endSession();
}
}