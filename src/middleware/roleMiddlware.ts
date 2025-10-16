import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface JwtPayload {
  id: number,
  roles: string,
  iat: number,
  epx: number
}

export default function RoleMiddlware(roles: string[]) {
  return function (req: Request, res: Response, next: NextFunction) {
    if (req.method === "OPTIONS") {
      next();
    }

    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        return res.status(403).json({ message: "Пользователь не авторизован" });
      }

      const decoder = jwt.verify(token, config.secret) as JwtPayload;
      console.log(decoder.roles)

      let hasRole = false;

      if (decoder.roles !== 'admin') {
        if (!hasRole) {
          return res.status(403).json({ message: "У вас нет доступа" });
        }
      } else {
        next();
      }
    } catch (e) {
      console.log(e);
      return res.status(403).json({ message: "Пользователь не авторизован" });
    }
  };
};