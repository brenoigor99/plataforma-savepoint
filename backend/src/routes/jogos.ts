import { Router } from 'express';
import type { Request, Response } from 'express';
import { pool } from '../config/db';

// Router: um grupo de rotas do mesmo assunto
export const jogosRouter = Router();

// Formato de cada linha devolvida
type JogoCatalogo = {
  id: number;
  titulo: string;
  desenvolvedora: string;
  preco: string; // o pg entrega NUMERIC como texto, para não perder precisão
  dataLancamento: string | null; // texto OU nulo
  classificacao: string | null;
};

jogosRouter.get('/', async (_req: Request, res: Response) => {
  // <JogoCatalogo> informa ao TypeScript o que esperamos (não confere o banco)
  const result = await pool.query<JogoCatalogo>(`
    SELECT
      idjogo AS id,
      titulojogo AS titulo,
      nomedesenvolvedora AS desenvolvedora,
      precojogo AS preco,
      data_lancamentojogo::text AS "dataLancamento",
      classificacao_indicativajogo AS classificacao
    FROM vw_catalogo_jogos
    ORDER BY titulojogo
  `);

  res.json(result.rows); // rows é o array de linhas
});