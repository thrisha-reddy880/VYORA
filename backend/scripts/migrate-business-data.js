import mongoose from 'mongoose';
import env from '../src/config/env.js';
import User from '../src/models/user.model.js';
import Business from '../src/models/business.model.js';
import Product from '../src/models/product.model.js';
import Sale from '../src/models/sale.model.js';
import Expense from '../src/models/expense.model.js';
import Customer from '../src/models/customer.model.js';
import Udhaar from '../src/models/udhaar.model.js';
const models = [
{ name: 'Products', model: Product },
{ name: 'Sales', model: Sale },
{ name: 'Expenses', model: Expense },
{ name: 'Customers', model: Customer },
{ name: 'Udhaar', model: Udhaar },
];
async function migrate() {
try {
    await mongoose.connect(env.mongoUri);
    const user = await User.findOne({
    email: 'owner@example.com',
    });
    if (!user) {
    throw new Error('Owner account not found. Migration stopped.');
    }
    const business = await Business.findById(user.businessId);
    if (!business) {
    throw new Error('Owner business not found. Migration stopped.');
    }
    console.log('Owner business found. Starting migration...');
    for (const item of models) {
    const result = await item.model.updateMany(
        {
        $or: [
            { businessId: { $exists: false } },
            { businessId: null },
        ],
        },
        {
        $set: { businessId: business._id },
        }
    );
    console.log(
        `${item.name}: matched ${result.matchedCount}, updated ${result.modifiedCount}`
    );
    }

    console.log('Migration completed successfully.');
} catch (error) {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
}
migrate();