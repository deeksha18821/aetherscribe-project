import { Request, Response, NextFunction } from 'express';
import { SpeechService } from '../services/speech.service';

export class SpeechController {
  static async transcribe(req: Request, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      const language = (req.body.language as string) || 'en';

      if (!file) {
        return res.status(400).json({
          success: false,
          error: { message: 'No audio file uploaded in request form field "audio" or "file".' },
        });
      }

      const result = await SpeechService.transcribeAudio(
        file.buffer,
        file.originalname,
        file.mimetype,
        language
      );

      res.status(200).json({
        success: true,
        message: 'Audio transcribed successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
