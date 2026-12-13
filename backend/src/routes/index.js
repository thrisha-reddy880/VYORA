
import { Router } from 'express';
import healthRoutes from './health.routes.js';
import productRoutes from './product.routes.js';
import saleRoutes from './sale.routes.js';
import expenseRoutes from './expense.routes.js';
import customerRoutes from './customer.routes.js';
import udhaarRoutes from './udhaar.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import assistantRoutes from './assistant.routes.js';
import authRoutes from './auth.routes.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to VYORA API',
    endpoints: [
      'GET /api/health',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/products',
      'POST /api/products',
      'GET /api/sales',
      'POST /api/sales',
      'GET /api/expenses',
      'POST /api/expenses',
      'GET /api/customers',
      'GET /api/udhaar',
      'GET /api/dashboard',
      'POST /api/assistant',
    ],
  });
});

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);

// All business data routes require authentication.
router.use('/products', protect, productRoutes);
router.use('/sales', protect, saleRoutes);
router.use('/expenses', protect, expenseRoutes);
router.use('/customers', protect, customerRoutes);
router.use('/udhaar', protect, udhaarRoutes);
router.use('/dashboard', protect, dashboardRoutes);
router.use('/assistant', protect, assistantRoutes);

export default router;