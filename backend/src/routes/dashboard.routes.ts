import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const router = Router();

// Guards
router.use(authenticateJWT);
router.use(authorizeRoles(Role.DOCTOR, Role.ADMIN));

router.get('/stats', DashboardController.getStats);
router.get('/analytics', DashboardController.getAnalytics);

export default router;
