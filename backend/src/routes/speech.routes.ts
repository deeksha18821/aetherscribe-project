import { Router } from 'express';
import multer from 'multer';
import { SpeechController } from '../controllers/speech.controller';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { Role } from '../validations/auth.validation';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB Max
});

const router = Router();

// Guards
router.use(authenticateJWT);
router.use(authorizeRoles(Role.DOCTOR, Role.ADMIN));

router.post(
  '/transcribe',
  upload.single('audio'),
  SpeechController.transcribe
);

export default router;
