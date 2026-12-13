import mongoose from 'mongoose';
const expenseSchema = new mongoose.Schema(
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
    date: {
    type: String,
    required: true,
    },
    time: {
    type: String,
    default: '',
    },
    category: {
    type: String,
    required: true,
    trim: true,
    },
    amount: {
    type: Number,
    required: true,
    min: 0,
    },
    description: {
    type: String,
    default: '',
    trim: true,
    },
    recordedBy: {
    type: String,
    default: 'Owner',
    },
},
{ timestamps: true }
);
expenseSchema.index({ businessId: 1, id: 1 }, { unique: true });
expenseSchema.set('toJSON', {
transform(_doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
},
});
const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;