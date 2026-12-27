import { Router } from 'express';
import type { Request, Response } from 'express';
import { pool } from '../config/db';
import { DatabaseError } from 'pg';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth';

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
  descricao: string | null;
  generos: string[];
};

jogosRouter.get('/', async (_req: Request, res: Response) => {
  // <JogoCatalogo> informa ao TypeScript o que esperamos (não confere o banco)
  const result = await pool.query<JogoCatalogo>(`
    SELECT
      v.idjogo AS id,
      v.titulojogo AS titulo,
      v.nomedesenvolvedora AS desenvolvedora,
      v.precojogo AS preco,
      v.data_lancamentojogo::text AS "dataLancamento",
      v.classificacao_indicativajogo AS classificacao,
      j.descricaojogo AS descricao,
      -- uma lista com os gêneros deste jogo
      ARRAY(
        SELECT g.nomegenero::text
        FROM vw_jogos_por_genero g
        WHERE g.idjogo = v.idjogo
      ) AS generos
    FROM vw_catalogo_jogos v
    JOIN jogo j ON j.idjogo = v.idjogo
    ORDER BY v.titulojogo
  `);

  res.json(result.rows); // rows é o array de linhas
});

jogosRouter.get('/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id); // vem como texto, vira número

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido' });
  }

  const result = await pool.query(
    `SELECT idjogo AS id, titulojogo AS titulo, precojogo AS preco
     FROM vw_catalogo_jogos
     WHERE idjogo = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ message: 'Jogo não encontrado' });
  }

  res.json(result.rows[0]); // só o primeiro, não a lista
});

jogosRouter.get('/:id/dlcs', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'ID inválido' });
    }
    const result = await pool.query(
        `SELECT iddlc AS id, titulodlc AS titulo, precodlc AS preco
         FROM dlc
         WHERE jogo_idjogo = $1`,
        [id]
    )

    res.json(result.rows);
});

jogosRouter.get('/:id/generos', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'ID inválido' });
    }
    const result = await pool.query(
        `SELECT idgenero AS id, nomegenero AS nome
         FROM vw_jogos_por_genero
         WHERE idjogo = $1`,
        [id]
    )
    
    res.json(result.rows);
});

jogosRouter.get('/:id/conquistas', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'ID inválido' });
    }
    const result = await pool.query(
        `SELECT idconquista AS id, nomeconquista AS nome,
        descricaoconquista AS descricao, xpconquista AS xp
         FROM conquista
         WHERE jogo_idjogo = $1`,
        [id]
    )

    res.json(result.rows);
});

jogosRouter.get('/:id/servidores', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'ID inválido' });
    }
    const result = await pool.query(
        `SELECT idservidor AS id, regiaoservidor AS regiao,
        statusservidor AS status, capacidade_maxservidor AS capacidade
         FROM servidor
         WHERE jogo_idjogo = $1`,
        [id]
    )

    res.json(result.rows);
});

const avaliacaoSchema = z.object({
  comentario: z.string().trim().min(1).max(2000), // não aceita vazio
  recomenda: z.boolean(),                         // true ou false, sem aspas
});

jogosRouter.post('/:id/avaliacoes', requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido' });
  }
  const dados = avaliacaoSchema.safeParse(req.body);
  if (!dados.success) {
    return res.status(400).json({ message: 'Dados inválidos' });
  }
  const { comentario, recomenda } = dados.data;
  const usuarioId = res.locals.usuarioId;

  // o usuário tem o jogo na biblioteca?
  const possui = await pool.query(
    'SELECT 1 FROM biblioteca WHERE usuario_idusuario = $1 AND jogo_idjogo = $2',
    [usuarioId, id]
  );
  if (possui.rows.length === 0) {
    return res.status(403).json({ message: 'Você precisa ter o jogo para avaliá-lo' });
  }

    try {
    await pool.query(
      `INSERT INTO avaliacao
         (usuario_idusuario, jogo_idjogo, comentarioavaliacao, dataavaliacao, votosutilavaliacao)
       VALUES ($1, $2, $3, NOW(), $4)`,
      [usuarioId, id, comentario, recomenda]
    );
    res.status(201).json({ message: 'Avaliação registrada' });
  } catch (error) {
    // 23505: a chave (usuário, jogo) já existe
    if (error instanceof DatabaseError && error.code === '23505') {
      return res.status(409).json({ message: 'Você já avaliou esse jogo' });
    }
    throw error;
  }
});

jogosRouter.get('/:id/avaliacoes', async (req: Request, res: Response) => {
  // 1. converta e valide o id (copie da rota de DLCs)
  const id = Number(req.params.id);
  if(!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'ID inválido' });
    }
  // 2. consulte avaliacao a JOIN usuario u ON ... WHERE jogo_idjogo = $1
  const result = await pool.query(`
    SELECT
      u.nicknameusuario AS autor,
      a.comentarioavaliacao AS comentario,
      a.dataavaliacao::text AS data,
      a.votosutilavaliacao AS recomenda
    FROM avaliacao a
    JOIN usuario u ON a.usuario_idusuario = u.idusuario
    WHERE a.jogo_idjogo = $1
    ORDER BY a.dataavaliacao DESC
  `, 
  [id]
  )
  // 3. responda com as linhas
  res.json(result.rows);
});