import { Router } from 'express';
import auth from '../middleware/auth.js';
import { getAnalytics } from '../controllers/analytics.js';

const router = Router();

router.get('/', auth, getAnalytics);

export default router;
