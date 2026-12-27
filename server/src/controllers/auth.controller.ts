import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { notFound, unauthorized } from '../utils/errors';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function me(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw unauthorized();
    }
    const user = await authService.getCurrentUser(req.user.userId);
    if (!user) {
      throw notFound('User not found');
    }
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}
