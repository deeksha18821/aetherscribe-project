import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { validateRequest } from '../middlewares/validateRequest';
import {
  summarizeSchema,
  generateSoapSchema,
  extractEntitiesSchema,
  updateSoapSchema,
} from '../validations/ai.validation';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const router = Router();

// Apply JWT authentication & role checks
router.use(authenticateJWT);
router.use(authorizeRoles(Role.DOCTOR, Role.ADMIN));

router.post('/extract-entities', validateRequest(extractEntitiesSchema), AIController.extractEntities);
router.post('/summarize', validateRequest(summarizeSchema), AIController.summarize);
router.post('/generate-soap', validateRequest(generateSoapSchema), AIController.generateSoap);
router.put('/soap/:consultationId', validateRequest(updateSoapSchema), AIController.updateSoap);

export default router;
