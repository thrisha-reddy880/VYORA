import Customer from '../models/customer.model.js';
export async function getCustomers(req, res, next) {
try {
    const customers = await Customer.find({
    businessId: req.businessId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
    success: true,
    data: customers,
    });
} catch (error) {
    next(error);
}
}
export async function createCustomer(req, res, next) {
try {
    const { id, name, phone, email, address } = req.body;
    if (!name?.trim()) {
    return res.status(400).json({
        success: false,
        message: 'Customer name is required',
    });
    }

    const customer = await Customer.create({
    id: id || `customer-${Date.now()}`,
    businessId: req.businessId,
    name: name.trim(),
    phone: phone || '',
    email: email || '',
    address: address || '',
    });

    res.status(201).json({
    success: true,
    message: 'Customer created successfully',
    data: customer,
    });
} catch (error) {
    next(error);
}
}