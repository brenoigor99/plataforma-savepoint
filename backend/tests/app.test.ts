import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest'; // faz requisições sem abrir porta
import { app } from '../src/app';
import { pool } from '../src/config/db';

// Fecha as conexões ao terminar
afterAll(async () => {
  await pool.end();
});

describe('API base', () => {
  it('GET /health responde ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
  });

  it('rota inexistente responde 404', async () => {
    const res = await request(app).get('/nao-existe');
    expect(res.status).toBe(404);
  });

  it('JSON inválido responde 400', async () => {
    const res = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{errado');
    expect(res.status).toBe(400);
  });
});