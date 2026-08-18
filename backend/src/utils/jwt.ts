import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { Role } from '../validations/auth.validation';

export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: '7d',
  });
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwtSecret) as JwtPayload;
};
