import express from 'express';
import {
    create,
    list,
    getById,
    addNote,
    getProches,
    priseEnCharge,
    changeStatut,
} from '../controllers/intervention.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', list);
router.post('/', authorize(['client']), create);
router.get('/proches', authorize(['technicien']), getProches);
router.get('/:id', getById);
router.patch('/:id/prise-en-charge', authorize(['technicien']), priseEnCharge);
router.patch('/:id/statut', authorize(['technicien']), changeStatut);
router.post('/:id/notes', addNote);

export default router;