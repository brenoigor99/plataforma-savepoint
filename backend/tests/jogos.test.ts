import { afterAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

afterAll(async () => {
  await pool.end();
});

it('GET /jogos lista o catálogo', async () => {
  const res = await request(app).get('/jogos');
  expect(res.status).toBe(200);
  expect(res.body).toContainEqual(
    expect.objectContaining({ titulo: 'Hades', preco: '79.90', generos: expect.arrayContaining(['Roguelike'])})
  );
});

it('GET /jogos/999 responde 404', async () => {
  const res = await request(app).get('/jogos/999');
  expect(res.status).toBe(404);
});

it('GET /jogos/2 responde 200', async () => {
  const res = await request(app).get('/jogos/2');
  expect(res.status).toBe(200);
  expect(res.body).toEqual(
    expect.objectContaining({ titulo: 'Hades', preco: '79.90' })
  );
});

it('GET /jogos/abc responde 400', async () =>{
  const res = await request(app).get('/jogos/abc');
  expect(res.status).toBe(400);
});

it('GET /jogos/1/dlcs lista as DLCs', async () => {
  const res = await request(app).get('/jogos/1/dlcs');
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(1);
});

it('GET /jogos/2/dlcs devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/2/dlcs');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('GET /jogos/abc/dlcs responde 400', async () => {
  const res = await request(app).get('/jogos/abc/dlcs');
  expect(res.status).toBe(400);
});

it('GET /jogos/999/dlcs devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/999/dlcs');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('GET /jogos/1/generos lista os gêneros', async () => {
  const res = await request(app).get('/jogos/1/generos');
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(2);
});

it('GET /jogos/abc/generos devolve 400', async () => {
  const res = await request(app).get('/jogos/abc/generos');
  expect(res.status).toBe(400);
});

it('GET /jogos/999/generos devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/999/generos');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('GET /jogos/1/conquistas lista as conquistas', async () => {
  const res = await request(app).get('/jogos/1/conquistas');
  expect(res.status).toBe(200);
  expect(res.body).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ nome: 'Tornou-se Lorde'}),
    ])
  )
});

it('GET /jogos/3/conquistas devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/3/conquistas');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('GET /jogos/abc/conquistas responde 400', async () => {
  const res = await request(app).get('/jogos/abc/conquistas');
  expect(res.status).toBe(400);
});

it('GET /jogos/999/conquistas devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/999/conquistas');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('GET /jogos/1/servidores lista os servidores', async () => {
  const res = await request(app).get('/jogos/1/servidores');
  expect(res.status).toBe(200);
  expect(res.body).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ regiao: 'América do Sul' }),
      expect.objectContaining({ regiao: 'Europa' }),
    ])
  )
});

it('GET /jogos/2/servidores devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/2/servidores')
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('GET /jogos/abc/servidores responde 400', async () => {
  const res = await request(app).get('/jogos/abc/servidores');
  expect(res.status).toBe(400);
});

it('GET /jogos/999/servidores devolve lista vazia', async () => {
  const res = await request(app).get('/jogos/999/servidores');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});