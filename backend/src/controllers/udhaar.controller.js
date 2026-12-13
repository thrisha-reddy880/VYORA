
import Udhaar from '../models/udhaar.model.js';

export async function getUdhaar(req, res, next) {
  try {
    const records = await Udhaar.find({
      businessId: req.businessId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    next(error);
  }
}

export async function addUdhaarPayment(req, res, next) {
  try {
    const { amount, note = '' } = req.body;
    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid payment amount',
      });
    }

    const record = await Udhaar.findOne({
      id: req.params.id,
      businessId: req.businessId,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Udhaar record not found',
      });
    }

    if (paymentAmount > record.balance) {
      return res.status(400).json({
        success: false,
        message: 'Payment cannot exceed the outstanding balance',
      });
    }

    record.paidAmount += paymentAmount;
    record.balance = record.totalAmount - record.paidAmount;
    record.status = record.balance === 0 ? 'Paid' : 'Pending';

    record.payments.push({
      amount: paymentAmount,
      date: new Date().toISOString().slice(0, 10),
      note,
    });

    await record.save();

    res.status(200).json({
      success: true,
      message: 'Payment recorded successfully',
      data: record,
    });
  } catch (error) {
    next(error);
  }
}

export async function createUdhaar(req, res, next) {
  try {
    const {
      id,
      customerId,
      customer,
      phone,
      totalAmount,
      paidAmount = 0,
      dueDate,
    } = req.body;

    const total = Number(totalAmount);
    const paid = Number(paidAmount);

    if (!customer?.trim() || !Number.isFinite(total) || total <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and a valid total amount are required',
      });
    }

    if (!Number.isFinite(paid) || paid < 0 || paid > total) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount must be between zero and the total amount',
      });
    }

    const balance = total - paid;

    const record = await Udhaar.create({
      id: id || `udhaar-${Date.now()}`,
      businessId: req.businessId,
      customerId: customerId || '',
      customer: customer.trim(),
      phone: phone || '',
      totalAmount: total,
      paidAmount: paid,
      balance,
      dueDate: dueDate || '',
      status: balance === 0 ? 'Paid' : 'Pending',
    });

    res.status(201).json({
      success: true,
      message: 'Udhaar record created successfully',
      data: record,
    });
  } catch (error) {
    next(error);
  }
}