import { NextFunction, Request, Response } from 'express';
import { AuthService, authService } from '../services/auth.service';
import { ApiSuccessResponse, LoginDto, LoginResponseDto } from '../types';

/**
 * HTTP controller handling authentication endpoints.
 */
export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = req.body as LoginDto;
      const data = await this.service.login(dto);

      const response: ApiSuccessResponse<LoginResponseDto> = {
        success: true,
        data,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
