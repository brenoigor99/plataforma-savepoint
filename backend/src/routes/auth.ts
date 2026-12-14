import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';

export const authRouter = Router();

// As regras do que aceitamos
const cadastroSchema = z.object({
  nickname: z.string().trim().min(3).max(50),
  email: z.email().max(150),
  senha: z.string().min(8).max(72), // o bcrypt tem limite de 72 bytes
});

// POST: enviar dados para criar algo
authRouter.post('/register', (req: Request, res: Response) => {
  const dados = cadastroSchema.safeParse(req.body); // confere sem lançar erro

  if (!dados.success) {
    return res.status(400).json({
      message: 'Dados inválidos',
      campos: dados.error.issues.map((erro) => erro.path.join('.')), // quais falharam
    });
  }

  // por enquanto só devolvemos, sem a senha
  res.json({ nickname: dados.data.nickname, email: dados.data.email });
});