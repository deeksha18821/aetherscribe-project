import { Router } from 'express';
import { ConsultationController } from '../controllers/consultation.controller';
import { validateRequest } from '../middlewares/validateRequest';
import { createConsultationSchema, updateConsultationSchema } from '../validations/consultation.validation';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const router = Router();

// Apply JWT authentication & role checks
router.use(authenticateJWT);
router.use(authorizeRoles(Role.DOCTOR, Role.ADMIN));

router.post('/', validateRequest(createConsultationSchema), ConsultationController.createConsultation);
router.get('/', ConsultationController.getConsultations);
router.get('/:id', ConsultationController.getConsultationById);
router.put('/:id', validateRequest(updateConsultationSchema), ConsultationController.updateConsultation);

export default router;
