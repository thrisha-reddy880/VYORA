import mongoose from 'mongoose';
const saleItemSchema = new mongoose.Schema(
{
    productId: {
    type: String,
    required: true,
    },
    name: {
    type: String,
    required: true,
    trim: true,
    },
    qty: {
    type: Number,
    required: true,
    min: 1,
    },
    price: {
    type: Number,
    required: true,
    min: 0,
    },
    total: {
    type: Number,
    required: true,
    min: 0,
    },
},
{ _id: false }
);
const saleSchema = new mongoose.Schema(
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
    items: {
    type: [saleItemSchema],
    required: true,
    validate: {
        validator: (items) => items.length > 0,
        message: 'A sale must contain at least one item',
    },
    },
    date: {
    type: String,
    required: true,
    },
    time: {
    type: String,
    default: '',
    },
    customerId: {
    type: String,
    default: '',
    },
    customer: {
    type: String,
    default: 'Walk-in customer',
    },
    paymentMode: {
    type: String,
    default: 'Cash',
    },
    quantity: {
    type: Number,
    required: true,
    min: 1,
    },
    amount: {
    type: Number,
    required: true,
    min: 0,
    },
    status: {
    type: String,
    default: 'Completed',
    },
},
{ timestamps: true }
);
saleSchema.index({ businessId: 1, id: 1 }, { unique: true });
saleSchema.set('toJSON', {
transform(_doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
},
});
const Sale = mongoose.model('Sale', saleSchema);
export default Sale;