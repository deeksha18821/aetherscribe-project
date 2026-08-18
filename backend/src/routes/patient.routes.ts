import { Router } from 'express';
import { PatientController } from '../controllers/patient.controller';
import { validateRequest } from '../middlewares/validateRequest';
import { createPatientSchema, updatePatientSchema } from '../validations/patient.validation';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const router = Router();

// Apply JWT authentication and DOCTOR/ADMIN authorization to all patient endpoints
router.use(authenticateJWT);
router.use(authorizeRoles(Role.DOCTOR, Role.ADMIN));

router.post('/', validateRequest(createPatientSchema), PatientController.createPatient);
router.get('/', PatientController.getPatients);
router.get('/:id', PatientController.getPatientById);
router.put('/:id', validateRequest(updatePatientSchema), PatientController.updatePatient);
router.delete('/:id', PatientController.deletePatient);

export default router;
