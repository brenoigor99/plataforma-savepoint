import { afterAll, beforeAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

let token = '';

beforeAll(async () => {
  const sufixo = `${Date.now()}${Math.floor(Math.random() * 10000)}`; // número que muda a cada execução
  const email = `teste${sufixo}@example.com`;
  await request(app)
    .post('/auth/register')
    .send({ nickname: `teste${sufixo}`, email, senha: '12345678' });
  const login = await request(app)
    .post('/auth/login')
    .send({ email, senha: '12345678' });
  token = login.body.token;
});

afterAll(async () => {
  await pool.end();
});

it('POST /conquistas/2/desbloqueio sem token responde 401', async () => {
    const response = await request(app).post('/conquistas/2/desbloqueio');
    expect(response.statusCode).toBe(401);
});

it('/conquistas/abc/desbloqueio responde 400', async () => {
    const response = await request(app).post('/conquistas/abc/desbloqueio').set('Authorization', `Bearer ${token}`);
    expect(response.statusCode).toBe(400);
});

it('/conquistas/999/desbloqueio responde 404', async () => {
    const response = await request(app).post('/conquistas/999/desbloqueio').set('Authorization', `Bearer ${token}`);
    expect(response.statusCode).toBe(404);
});

it('se não tiver o jogo responde 403', async () => {
  const response = await request(app)
    .post('/conquistas/1/desbloqueio')
    .set('Authorization', `Bearer ${token}`);
  expect(response.status).toBe(403);
});

it('comprar o jogo e desbloquear a conquista reponde 201', async () => {
    const compra = await request(app)
        .post('/compras')
        .set('Authorization', `Bearer ${token}`)
        .send({jogoId: 2, metodoPagamento: 'PIX'});
    expect(compra.status).toBe(201);

    const response = await request(app)
        .post('/conquistas/2/desbloqueio')
        .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(201);
});

it('desbloquear a mesma conquista responde 409', async () => {
    const response = await request(app)
        .post('/conquistas/2/desbloqueio')
        .set('Authorization', `Bearer ${token}`);;
    expect(response.statusCode).toBe(409);
});
