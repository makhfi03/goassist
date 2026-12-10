import express from 'express';
import { listSites, createSite, updateSite } from '../controllers/site.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(protect, authorize(['client']));

router.get('/', listSites);
router.post('/', createSite);
router.patch('/:id', updateSite);

export default router;