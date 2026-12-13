import { Router } from 'express';
import {
getUdhaar,
createUdhaar,
addUdhaarPayment,
} from '../controllers/udhaar.controller.js';

const router = Router();
router.get('/', getUdhaar);
router.post('/', createUdhaar);
router.post('/:id/payments', addUdhaarPayment);
export default router;