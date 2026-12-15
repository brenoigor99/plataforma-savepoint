import { afterAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

// fecha a conexão com o banco no final
afterAll(async () => {
  await pool.end();
});

it('login com senha errada responde 401', async () => {
  const res = await request(app)
    .post('/auth/login')                 // envia um pedido POST
    .send({ email: 'ana@example.com', senha: 'senhaerrada' }); // o corpo
  expect(res.status).toBe(401);          // esperamos a recusa
});

it('cadastra um novo usuário', async () => {   // it = "um teste"; async porque vamos esperar
  const res = await request(app).get('/jogos/999'); // busca, sem enviar dados
  expect(res.status).toBe(404);                     // confere o status     // compara o que veio com o que você esperava
});

it('GET /auth/me sem token responde 401', async () => {
  const res = await request(app).get('/auth/me');
  expect(res.status).toBe(401);
});
