import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const router = Router();

// Strict Security Barrier: All admin routes strictly require valid JWT AND ADMIN role
router.use(authenticateJWT);
router.use(authorizeRoles(Role.ADMIN));

router.get('/stats', AdminController.getStats);
router.get('/users', AdminController.getUsers);
router.get('/users/:id', AdminController.getUserById);
router.put('/users/:id/status', AdminController.updateUserStatus);
router.put('/users/:id/role', AdminController.updateUserRole);
router.get('/audit-logs', AdminController.getAuditLogs);

export default router;
