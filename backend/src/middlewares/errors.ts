// "import type": só tipos, somem na hora de executar
import type { Request, Response, NextFunction } from 'express';

// Chega aqui o que nenhuma rota respondeu
export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: 'Rota não encontrada' });
}

// 4 parâmetros: é assim que o Express reconhece um tratador de erros
export function errorHandler(
  error: unknown, // não sabemos o que foi lançado
  _req: Request,
  res: Response,
  next: NextFunction
) {
  // Se a resposta já começou, deixa o Express encerrar
  if (res.headersSent) {
    return next(error);
  }
  // O corpo enviado não é um JSON válido
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'JSON inválido' });
  }
  console.error(error); // detalhe só no terminal
  res.status(500).json({ message: 'Erro interno do servidor' });
}