import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../middlewares/error.middleware';
import { AuthRepository, authRepository } from '../repositories/auth.repository';
import { JwtPayload, LoginDto, LoginResponseDto } from '../types';

/**
 * Business logic layer for HR user authentication and JWT issuance.
 */
export class AuthService {
  constructor(private readonly repository: AuthRepository = authRepository) {}

  public async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.repository.findByEmail(dto.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
    };

    const token = jwt.sign(payload, env.jwt.secret, {
      expiresIn: env.jwt.expiresIn as jwt.SignOptions['expiresIn'],
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }
}

export const authService = new AuthService();
