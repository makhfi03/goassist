import express from 'express';
import { listSecteurs } from '../controllers/secteur.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', protect, authorize(['client']), listSecteurs);

export default router;