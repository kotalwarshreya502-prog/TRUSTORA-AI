import express from 'express';
import { seedTechNovaDemo } from '../controllers/demoController.js';

const router = express.Router();

// Allow seeding demo workspace freely or during live evaluation
router.post('/seed', seedTechNovaDemo);

export default router;

