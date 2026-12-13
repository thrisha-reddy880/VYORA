import mongoose from 'mongoose';
const paymentSchema = new mongoose.Schema(
{
    amount: { type: Number, required: true, min: 0.01 },
    date: {
    type: String,
    default: () => new Date().toISOString().slice(0, 10),
    },
    note: { type: String, default: '' },
},
{ _id: false }
);
const udhaarSchema = new mongoose.Schema(
{
    id: { type: String, required: true },
    businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true,
    index: true,
    },
    customerId: { type: String, default: '' },
    customer: { type: String, required: true, trim: true },
    phone: { type: String, default: '' },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    balance: { type: Number, required: true, min: 0 },
    dueDate: { type: String, default: '' },
    status: { type: String, default: 'Pending' },
    payments: { type: [paymentSchema], default: [] },
},
{ timestamps: true }
);
udhaarSchema.index({ businessId: 1, id: 1 }, { unique: true });
udhaarSchema.set('toJSON', {
transform(_doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
},
});
const Udhaar = mongoose.model('Udhaar', udhaarSchema);
export default Udhaar;