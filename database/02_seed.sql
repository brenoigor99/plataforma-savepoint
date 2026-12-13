BEGIN;

INSERT INTO desenvolvedora (nomedesenvolvedora, paisdesenvolvedora, sitedesenvolvedora) VALUES
('FromSoftware', 'Japão', 'www.fromsoftware.jp'),
('Supergiant Games', 'EUA', 'www.supergiantgames.com'),
('CD Projekt Red', 'Polônia', 'www.cdprojektred.com');

INSERT INTO genero (nomegenero) VALUES
('RPG'),
('Ação'),
('Roguelike'),
('Indie');

INSERT INTO jogo (
  desenvolvedora_iddesenvolvedora,
  titulojogo,
  descricaojogo,
  precojogo,
  data_lancamentojogo,
  classificacao_indicativajogo,
  multiplayerjogo
) VALUES
(1, 'Elden Ring', 'RPG de mundo aberto desafiador.', 249.90, '2022-02-25', '16', TRUE),
(2, 'Hades', 'Roguelike de ação com mitologia grega.', 79.90, '2020-09-17', '12', FALSE),
(3, 'Cyberpunk 2077', 'RPG de ação em mundo aberto futurista.', 199.90, '2020-12-10', '18', FALSE);

INSERT INTO jogo_genero (jogo_idjogo, genero_idgenero) VALUES
(1, 1), (1, 2),
(2, 3), (2, 2), (2, 4),
(3, 1), (3, 2);

INSERT INTO dlc (jogo_idjogo, titulodlc, precodlc) VALUES
(1, 'Shadow of the Erdtree', 149.90),
(3, 'Phantom Liberty', 99.90);

INSERT INTO conquista (jogo_idjogo, nomeconquista, descricaoconquista, xpconquista) VALUES
(1, 'Tornou-se Lorde', 'Derrote o chefe final.', 100),
(2, 'Sangue e Escuridão', 'Complete o jogo pela primeira vez.', 50);

INSERT INTO servidor (jogo_idjogo, regiaoservidor, statusservidor, capacidade_maxservidor) VALUES
(1, 'América do Sul', 'Online', 5000),
(1, 'Europa', 'Offline', 3000);

COMMIT;