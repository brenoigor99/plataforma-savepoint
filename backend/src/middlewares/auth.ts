import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // o cabeçalho chega assim: "Bearer eyJhbGci..."
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Faça login para continuar' });
  }

  try {
    // confere a assinatura e a validade
    const dados = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    res.locals.usuarioId = Number(dados.sub); // anota quem é
    next(); // pode passar
  } catch {
    res.status(401).json({ message: 'Token inválido ou vencido' });
  }
}