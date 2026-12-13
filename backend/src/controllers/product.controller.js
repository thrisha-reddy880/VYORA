import Product from '../models/product.model.js';
export async function getProducts(req, res, next) {
try {
    const products = await Product.find({
    businessId: req.businessId,
    }).sort({ createdAt: -1 });
    res.status(200).json({
    success: true,
    data: products,
    });
} catch (error) {
    next(error);
}
}
export async function createProduct(req, res, next) {
try {
    const {
    id,
    name,
    category,
    unit,
    price,
    stock,
    lowStockAt,
    sku,
    } = req.body;
    if (!name?.trim() || !category?.trim()) {
    return res.status(400).json({
        success: false,
        message: 'Product name and category are required',
    });
    }
    const product = await Product.create({
    id: id || `p-${Date.now()}`,
    businessId: req.businessId,
    name: name.trim(),
    category: category.trim(),
    unit: unit || 'piece',
    price: Number(price),
    stock: Number(stock),
    lowStockAt: Number(lowStockAt) || 0,
    sku: sku?.trim() || `SKU-${Date.now()}`,
    });
    res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
    });
} catch (error) {
    next(error);
}
}
export async function updateProduct(req, res, next) {
try {
    const updates = { ...req.body };
    delete updates.businessId;
    delete updates._id;
    delete updates.id;
    const product = await Product.findOneAndUpdate(
    {
        id: req.params.id,
        businessId: req.businessId,
    },
    updates,
    { new: true, runValidators: true }
    );
    if (!product) {
    return res.status(404).json({
        success: false,
        message: 'Product not found',
    });
    }
    res.status(200).json({
    success: true,
    data: product,
    });
} catch (error) {
    next(error);
}
}
export async function deleteProduct(req, res, next) {
try {
    const product = await Product.findOneAndDelete({
    id: req.params.id,
    businessId: req.businessId,
    });

    if (!product) {
    return res.status(404).json({
        success: false,
        message: 'Product not found',
    });
    }
    res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    });
} catch (error) {
    next(error);
}
}