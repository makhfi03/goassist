import express from 'express';
import { getStatsSecteurs } from '../controllers/statistique.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/secteurs', protect, authorize(['client']), getStatsSecteurs);

export default router;