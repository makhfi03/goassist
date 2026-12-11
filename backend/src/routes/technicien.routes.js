import express from 'express';
import { updatePosition, updateDisponibilite } from '../controllers/technicien.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(protect, authorize(['technicien']));

router.patch('/me/position', updatePosition);
router.patch('/me/disponibilite', updateDisponibilite);

export default router;