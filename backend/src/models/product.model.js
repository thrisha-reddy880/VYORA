import mongoose from 'mongoose';
const productSchema = new mongoose.Schema(
{
    id: {
    type: String,
    required: true,
    trim: true,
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
    category: {
    type: String,
    required: true,
    trim: true,
    },
    unit: {
    type: String,
    default: 'piece',
    },
    price: {
    type: Number,
    required: true,
    min: 0,
    },
    stock: {
    type: Number,
    required: true,
    min: 0,
    },
    lowStockAt: {
    type: Number,
    default: 0,
    min: 0,
    },
    sku: {
    type: String,
    required: true,
    trim: true,
    },
},
{ timestamps: true }
);
productSchema.index({ businessId: 1, id: 1 }, { unique: true });
productSchema.index({ businessId: 1, sku: 1 }, { unique: true });
productSchema.set('toJSON', {
transform(_doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
},
});

const Product = mongoose.model('Product', productSchema);
export default Product;