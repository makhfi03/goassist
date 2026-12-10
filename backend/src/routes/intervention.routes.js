import express from 'express';
import { create, list, getById, addNote } from '../controllers/intervention.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', list);
router.post('/', authorize(['client']), create);
router.get('/:id', getById);
router.post('/:id/notes', addNote);

export default router;