import { Router } from 'express';
import { AlertController } from '../controllers/alert.controller';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const router = Router();

// Apply JWT authentication & role guard
router.use(authenticateJWT);
router.use(authorizeRoles(Role.DOCTOR, Role.ADMIN));

router.get('/', AlertController.getAlerts);
router.put('/read-all', AlertController.markAllAsRead);
router.put('/:id/read', AlertController.markAsRead);

export default router;
