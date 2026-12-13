import mongoose from 'mongoose';
const customerSchema = new mongoose.Schema(
{
    id: {
    type: String,
    required: true,
    },
    businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true,
    index: true,
    },
    name: {
    type: String,
    required: true,
    trim: true,
    },
    phone: {
    type: String,
    default: '',
    trim: true,
    },
    email: {
    type: String,
    default: '',
    trim: true,
    },
    address: {
    type: String,
    default: '',
    trim: true,
    },
    totalPurchases: {
    type: Number,
    default: 0,
    min: 0,
    },
    totalSpent: {
    type: Number,
    default: 0,
    min: 0,
    },
},
{ timestamps: true }
);
customerSchema.index({ businessId: 1, id: 1 }, { unique: true });
customerSchema.set('toJSON', {
transform(_doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
},
});
const Customer = mongoose.model('Customer', customerSchema);
export default Customer;