-- ==========================================
-- PARTE 1: CRIAÇÃO DAS TABELAS (DDL)
-- ==========================================

CREATE TABLE Genero (
  idGenero SERIAL  NOT NULL ,
  nomeGenero VARCHAR(50)   NOT NULL   ,
PRIMARY KEY(idGenero));




CREATE TABLE Desenvolvedora (
  idDesenvolvedora SERIAL  NOT NULL ,
  nomeDesenvolvedora VARCHAR(100)   NOT NULL ,
  paisDesenvolvedora VARCHAR(60)    ,
  siteDesenvolvedora VARCHAR(200)      ,
PRIMARY KEY(idDesenvolvedora));




CREATE TABLE Usuario (
  idUsuario SERIAL  NOT NULL ,
  nicknameUsuario VARCHAR(50)   NOT NULL ,
  emailUsuario VARCHAR(150)   NOT NULL ,
  senhaUsuario VARCHAR(255)   NOT NULL ,
  paisUsuario VARCHAR(50)    ,
  data_cadastroUsuario TIMESTAMP   NOT NULL   ,
PRIMARY KEY(idUsuario));




CREATE TABLE Jogo (
  idJogo SERIAL  NOT NULL ,
  Desenvolvedora_idDesenvolvedora INTEGER   NOT NULL ,
  tituloJogo VARCHAR(150)   NOT NULL ,
  descricaoJogo TEXT    ,
  precoJogo DECIMAL(10,2)   NOT NULL ,
  data_lancamentoJogo DATE    ,
  classificacao_indicativaJogo VARCHAR(10)    ,
  multiplayerJogo BOOL      ,
PRIMARY KEY(idJogo),
  FOREIGN KEY(Desenvolvedora_idDesenvolvedora)
    REFERENCES Desenvolvedora(idDesenvolvedora));


CREATE INDEX IFK_Desenvolve ON Jogo (Desenvolvedora_idDesenvolvedora);


CREATE TABLE Compra (
  idCompra SERIAL  NOT NULL ,
  Usuario_idUsuario INTEGER   NOT NULL ,
  dataCompra TIMESTAMP   NOT NULL ,
  valorCompra DECIMAL(10,2)    ,
  metodo_pagamentoCompra VARCHAR(30)      ,
PRIMARY KEY(idCompra),
  FOREIGN KEY(Usuario_idUsuario)
    REFERENCES Usuario(idUsuario));


CREATE INDEX IFK_Realiza ON Compra (Usuario_idUsuario);


CREATE TABLE Conquista (
  idConquista SERIAL  NOT NULL ,
  Jogo_idJogo INTEGER   NOT NULL ,
  nomeConquista VARCHAR(100)   NOT NULL ,
  descricaoConquista VARCHAR(255)    ,
  xpConquista INTEGER      ,
PRIMARY KEY(idConquista),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo));


CREATE INDEX IFK_Oferece ON Conquista (Jogo_idJogo);


CREATE TABLE Biblioteca (
  Usuario_idUsuario INTEGER   NOT NULL ,
  Jogo_idJogo INTEGER   NOT NULL ,
  data_compra DATE   NOT NULL ,
  horas_jogadas DECIMAL(8,1)    ,
  status_jogo VARCHAR(20)      ,
PRIMARY KEY(Usuario_idUsuario, Jogo_idJogo),
  FOREIGN KEY(Usuario_idUsuario)
    REFERENCES Usuario(idUsuario),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo));


CREATE INDEX IFK_Possui ON Biblioteca (Usuario_idUsuario);
CREATE INDEX IFK_Esta_em ON Biblioteca (Jogo_idJogo);


CREATE TABLE Avaliacao (
  Usuario_idUsuario INTEGER   NOT NULL ,
  Jogo_idJogo INTEGER   NOT NULL ,
  comentarioAvaliacao TEXT    ,
  dataAvaliacao TIMESTAMP    ,
  votosUtilAvaliacao BOOL      ,
PRIMARY KEY(Usuario_idUsuario, Jogo_idJogo),
  FOREIGN KEY(Usuario_idUsuario)
    REFERENCES Usuario(idUsuario),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo));


CREATE INDEX IFK_Escreve ON Avaliacao (Usuario_idUsuario);
CREATE INDEX IFK_Recebe ON Avaliacao (Jogo_idJogo);


CREATE TABLE Jogo_Genero (
  Jogo_idJogo INTEGER   NOT NULL ,
  Genero_idGenero INTEGER   NOT NULL   ,
PRIMARY KEY(Jogo_idJogo, Genero_idGenero),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo),
  FOREIGN KEY(Genero_idGenero)
    REFERENCES Genero(idGenero));


CREATE INDEX IFK_Classificado_em ON Jogo_Genero (Jogo_idJogo);
CREATE INDEX IFK_Classifica ON Jogo_Genero (Genero_idGenero);


CREATE TABLE Conquista_Usuario (
  Usuario_idUsuario INTEGER   NOT NULL ,
  Conquista_idConquista INTEGER   NOT NULL ,
  data_hora_desbloqueio TIMESTAMP   NOT NULL   ,
PRIMARY KEY(Usuario_idUsuario, Conquista_idConquista),
  FOREIGN KEY(Usuario_idUsuario)
    REFERENCES Usuario(idUsuario),
  FOREIGN KEY(Conquista_idConquista)
    REFERENCES Conquista(idConquista));


CREATE INDEX IFK_Desbloqueia ON Conquista_Usuario (Usuario_idUsuario);
CREATE INDEX IFK_E_desbloqueada_por ON Conquista_Usuario (Conquista_idConquista);


CREATE TABLE DLC (
  idDLC SERIAL  NOT NULL ,
  Jogo_idJogo INTEGER   NOT NULL ,
  tituloDLC VARCHAR(150)   NOT NULL ,
  precoDLC DECIMAL(10,2)   NOT NULL   ,
PRIMARY KEY(idDLC),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo));


CREATE INDEX IFK_Tem ON DLC (Jogo_idJogo);


CREATE TABLE Servidor (
  idServidor SERIAL  NOT NULL ,
  Jogo_idJogo INTEGER   NOT NULL ,
  regiaoServidor VARCHAR(30)   NOT NULL ,
  statusServidor VARCHAR(20)   NOT NULL ,
  capacidade_maxServidor INTEGER   NOT NULL   ,
PRIMARY KEY(idServidor),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo));


CREATE INDEX IFK_Hospeda ON Servidor (Jogo_idJogo);


CREATE TABLE Item_compra (
  idItem_compra SERIAL  NOT NULL ,
  Jogo_idJogo INTEGER    ,
  DLC_idDLC INTEGER    ,
  Compra_idCompra INTEGER   NOT NULL ,
  preco_pago DECIMAL(10,2)   NOT NULL   ,
PRIMARY KEY(idItem_compra),
  FOREIGN KEY(Compra_idCompra)
    REFERENCES Compra(idCompra),
  FOREIGN KEY(DLC_idDLC)
    REFERENCES DLC(idDLC),
  FOREIGN KEY(Jogo_idJogo)
    REFERENCES Jogo(idJogo));


CREATE INDEX IFK_Contem ON Item_compra (Compra_idCompra);
CREATE INDEX IFK_Vendida_como ON Item_compra (DLC_idDLC);
CREATE INDEX IFK_Vendido_como ON Item_compra (Jogo_idJogo);


-- ==========================================
-- PARTE 2: DADOS DE TESTE (DML)
-- ==========================================

INSERT INTO Desenvolvedora (nomeDesenvolvedora, paisDesenvolvedora, siteDesenvolvedora) VALUES
('FromSoftware', 'Japão', 'www.fromsoftware.jp'),
('Supergiant Games', 'EUA', 'www.supergiantgames.com'),
('CD Projekt Red', 'Polônia', 'www.cdprojektred.com');

INSERT INTO Genero (nomeGenero) VALUES 
('RPG'), ('Ação'), ('Roguelike'), ('Indie');

INSERT INTO Usuario (nicknameUsuario, emailUsuario, senhaUsuario, paisUsuario, data_cadastrousuario) VALUES
('BrenoGamer', '  BRENO@email.com  ', 'senha123', 'Brasil', CURRENT_TIMESTAMP),
('ViniciusL', 'vinicius@email.com', 'senha456', 'Brasil', CURRENT_TIMESTAMP),
('GamerGirl', 'girl@email.com', 'senha789', 'EUA', CURRENT_TIMESTAMP);

INSERT INTO Jogo (Desenvolvedora_idDesenvolvedora, tituloJogo, descricaoJogo, precoJogo, data_lancamentoJogo, classificacao_indicativaJogo, multiplayerJogo) VALUES
(1, 'Elden Ring', 'RPG de mundo aberto desafiador.', 249.90, '2022-02-25', '16', TRUE),
(2, 'Hades', 'Roguelike de ação com mitologia grega.', 79.90, '2020-09-17', '12', FALSE),
(3, 'Cyberpunk 2077', 'RPG de ação em mundo aberto futurista.', 199.90, '2020-12-10', '18', FALSE);

INSERT INTO Jogo_Genero (Jogo_idJogo, Genero_idGenero) VALUES
(1, 1), (1, 2), 
(2, 3), (2, 2), (2, 4), 
(3, 1), (3, 2);

INSERT INTO Compra (Usuario_idUsuario, dataCompra, valorCompra, metodo_pagamentoCompra) VALUES
(1, CURRENT_DATE, 0.00, 'Cartão de Crédito'),
(2, CURRENT_DATE, 0.00, 'PIX');

INSERT INTO DLC (Jogo_idJogo, tituloDLC, precoDLC) VALUES
(1, 'Shadow of the Erdtree', 149.90),
(3, 'Phantom Liberty', 99.90);

INSERT INTO Item_compra (Compra_idCompra, Jogo_idJogo, DLC_idDLC, preco_pago) VALUES
(1, 1, NULL, 249.90),
(2, 2, NULL, 79.90),
(2, NULL, 2, 99.90);

INSERT INTO Biblioteca (Usuario_idUsuario, Jogo_idJogo, data_compra, horas_jogadas, status_jogo) VALUES
(2, 3, CURRENT_DATE, 5, 'Jogando');

INSERT INTO Conquista (Jogo_idJogo, nomeConquista, descricaoConquista, xpConquista) VALUES
(1, 'Tornou-se Lorde', 'Derrote o chefe final.', 100),
(2, 'Sangue e Escuridão', 'Complete o jogo pela primeira vez.', 50);

INSERT INTO conquista_usuario (Usuario_idUsuario, Conquista_idConquista, data_hora_desbloqueio) VALUES
(1, 1, NOW());

INSERT INTO Servidor (Jogo_idJogo, regiaoServidor, statusServidor, capacidade_maxServidor) VALUES
(1, 'América do Sul', 'Online', 5000),
(1, 'Europa', 'Offline', 3000);

INSERT INTO Avaliacao (Usuario_idUsuario, Jogo_idJogo, comentarioAvaliacao, votosUtilAvaliacao) VALUES
(1, 1, 'Jogo incrível, mas muito difícil!', TRUE),
(2, 2, 'Melhor roguelike que já joguei.', FALSE);


-- ==========================================
-- PARTE 3: FUNÇÕES E TRIGGERS
-- ==========================================

-- TRIGGER 1: trg_usuario_data_cadastro
-- Tabela: Usuario (BEFORE INSERT)
-- Preenche a data de cadastro com a data e hora atuais se vier vazia
-- e padroniza o e-mail em minusculas, sem espacos nas pontas.

CREATE OR REPLACE FUNCTION fn_usuario_data_cadastro()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.data_cadastroUsuario IS NULL THEN
    NEW.data_cadastroUsuario := CURRENT_TIMESTAMP;
  END IF;

  NEW.emailUsuario := LOWER(TRIM(NEW.emailUsuario));

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_usuario_data_cadastro
BEFORE INSERT ON Usuario
FOR EACH ROW
EXECUTE FUNCTION fn_usuario_data_cadastro();


-- TRIGGER 2: trg_biblioteca_padroes
-- Tabela: Biblioteca (BEFORE INSERT OR UPDATE)
-- Define status "Nao jogado", horas 0 e data de compra atual se vierem vazios.
-- Muda o status para "Jogando" quando o jogo recebe horas e ainda estava "Nao jogado".
-- Recusa status fora da lista permitida e horas jogadas negativas.

CREATE OR REPLACE FUNCTION fn_biblioteca_padroes()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status_jogo IS NULL THEN
    NEW.status_jogo := 'Nao jogado';
  END IF;

  IF NEW.horas_jogadas IS NULL THEN
    NEW.horas_jogadas := 0;
  END IF;

  IF NEW.data_compra IS NULL THEN
    NEW.data_compra := CURRENT_DATE;
  END IF;

  IF NEW.horas_jogadas > 0 AND NEW.status_jogo = 'Nao jogado' THEN
    NEW.status_jogo := 'Jogando';
  END IF;

  IF NEW.status_jogo NOT IN ('Nao jogado', 'Jogando', 'Concluido', 'Pausado') THEN
    RAISE EXCEPTION 'Status invalido: use Nao jogado, Jogando, Concluido ou Pausado';
  END IF;

  IF NEW.horas_jogadas < 0 THEN
    RAISE EXCEPTION 'As horas jogadas nao podem ser negativas';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_biblioteca_padroes
BEFORE INSERT OR UPDATE ON Biblioteca
FOR EACH ROW
EXECUTE FUNCTION fn_biblioteca_padroes();


-- TRIGGER 3: trg_servidor_validacao
-- Tabela: Servidor (BEFORE INSERT OR UPDATE)
-- Recusa capacidade menor ou igual a zero e servidor de jogo que nao e multiplayer.
-- Define status "Offline" se vier vazio.

CREATE OR REPLACE FUNCTION fn_servidor_validacao()
RETURNS TRIGGER AS $$
DECLARE
  v_multiplayer BOOLEAN;
BEGIN
  IF NEW.capacidade_maxServidor <= 0 THEN
    RAISE EXCEPTION 'A capacidade do servidor deve ser maior que zero';
  END IF;

  SELECT multiplayerJogo
  INTO v_multiplayer
  FROM Jogo
  WHERE idJogo = NEW.Jogo_idJogo;

  IF v_multiplayer IS NOT TRUE THEN
    RAISE EXCEPTION 'Este jogo nao e multiplayer e nao pode ter servidor';
  END IF;

  IF NEW.statusServidor IS NULL THEN
    NEW.statusServidor := 'Offline';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_servidor_validacao
BEFORE INSERT OR UPDATE ON Servidor
FOR EACH ROW
EXECUTE FUNCTION fn_servidor_validacao();


-- TRIGGER 4: trg_item_compra_dlc
-- Tabela: Item_compra (BEFORE INSERT)
-- Impede a compra de uma DLC se o usuario nao tiver o jogo base na biblioteca.

CREATE OR REPLACE FUNCTION fn_item_compra_dlc()
RETURNS TRIGGER AS $$
DECLARE
  v_usuario INTEGER;
  v_jogo INTEGER;
BEGIN
  -- so itens que sao DLC precisam dessa checagem
  IF NEW.DLC_idDLC IS NOT NULL THEN

    SELECT Usuario_idUsuario
    INTO v_usuario
    FROM Compra
    WHERE idCompra = NEW.Compra_idCompra;

    SELECT Jogo_idJogo
    INTO v_jogo
    FROM DLC
    WHERE idDLC = NEW.DLC_idDLC;

    IF NOT EXISTS (SELECT 1
                   FROM Biblioteca
                   WHERE Usuario_idUsuario = v_usuario
                     AND Jogo_idJogo = v_jogo) THEN
      RAISE EXCEPTION 'Para comprar a DLC e preciso ter o jogo base';
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_item_compra_dlc
BEFORE INSERT ON Item_compra
FOR EACH ROW
EXECUTE FUNCTION fn_item_compra_dlc();


-- TRIGGER 5: trg_item_compra_biblioteca
-- Tabela de disparo: Item_compra (AFTER INSERT)
-- Tabela alterada: Biblioteca
-- Se o item for um jogo, adiciona o jogo a biblioteca do usuario que fez a compra.

CREATE OR REPLACE FUNCTION fn_item_compra_biblioteca()
RETURNS TRIGGER AS $$
BEGIN
  -- so jogos entram na biblioteca, DLC nao
  IF NEW.Jogo_idJogo IS NOT NULL THEN
    INSERT INTO Biblioteca (Usuario_idUsuario, Jogo_idJogo, data_compra)
    SELECT c.Usuario_idUsuario, NEW.Jogo_idJogo, c.dataCompra
    FROM Compra c
    WHERE c.idCompra = NEW.Compra_idCompra;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_item_compra_biblioteca
AFTER INSERT ON Item_compra
FOR EACH ROW
EXECUTE FUNCTION fn_item_compra_biblioteca();


-- TRIGGER 6: trg_item_compra_valor
-- Tabela de disparo: Item_compra (AFTER INSERT, UPDATE, DELETE)
-- Tabela alterada: Compra
-- Recalcula o valor total da compra somando o preco_pago de seus itens.

CREATE OR REPLACE FUNCTION fn_item_compra_atualiza_valor()
RETURNS TRIGGER AS $$
DECLARE
  v_id_compra INTEGER;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_id_compra := OLD.Compra_idCompra;
  ELSE
    v_id_compra := NEW.Compra_idCompra;
  END IF;

  UPDATE Compra
  SET valorCompra = COALESCE(
        (SELECT SUM(preco_pago)
         FROM Item_compra
         WHERE Compra_idCompra = v_id_compra), 0)
  WHERE idCompra = v_id_compra;

  -- se o item foi movido para outra compra, recalcula a antiga tambem
  IF TG_OP = 'UPDATE' AND OLD.Compra_idCompra <> NEW.Compra_idCompra THEN
    UPDATE Compra
    SET valorCompra = COALESCE(
          (SELECT SUM(preco_pago)
           FROM Item_compra
           WHERE Compra_idCompra = OLD.Compra_idCompra), 0)
    WHERE idCompra = OLD.Compra_idCompra;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_item_compra_valor
AFTER INSERT OR UPDATE OR DELETE ON Item_compra
FOR EACH ROW
EXECUTE FUNCTION fn_item_compra_atualiza_valor();


-- ==========================================
-- PARTE 4: VIEWS
-- ==========================================

-- VIEW 1: vw_catalogo_jogos
-- Objetivo: listar os jogos com a desenvolvedora responsável por cada um.
-- Tabelas: Jogo, Desenvolvedora

CREATE OR REPLACE VIEW vw_catalogo_jogos AS
SELECT
	j.idJogo,
	j.tituloJogo,
	d.nomeDesenvolvedora,
	j.precoJogo,
	j.data_lancamentoJogo,
	j.classificacao_indicativaJogo
FROM Jogo j
JOIN Desenvolvedora d ON d.idDesenvolvedora = j.Desenvolvedora_idDesenvolvedora;


-- VIEW 2: vw_biblioteca_usuario
-- Objetivo: mostrar a biblioteca de cada usuario, com os jogos que possui,
-- horas jogadas e status.
-- Tabelas: Usuario, Biblioteca, Jogo

CREATE OR REPLACE VIEW vw_biblioteca_usuario AS
SELECT
	u.idUsuario,
	u.nicknameUsuario,
	j.tituloJogo,
	b.data_compra,
	b.horas_jogadas,
	b.status_jogo
FROM Biblioteca b
JOIN Usuario u ON u.idUsuario = b.Usuario_idUsuario
JOIN Jogo j ON j.idJogo = b.Jogo_idJogo;


-- VIEW 3: vw_jogos_por_genero
-- Objetivo: listar jogos junto com seus generos.
-- Tabelas: Jogo, Jogo_genero, Genero

CREATE OR REPLACE VIEW vw_jogos_por_genero AS
SELECT
	j.idJogo,
	j.tituloJogo,
	g.idGenero,
	g.nomeGenero
FROM Jogo_Genero jg
JOIN Jogo j ON j.idJogo = jg.Jogo_idJogo
JOIN Genero g ON g.idGenero = jg.Genero_idGenero;


-- VIEW 4: vw_servidores_jogo
-- Objetivo: listar os servidores de cada jogo, com regiao, 
-- status e capacidade.
-- Tabelas: Servidor, Jogo

CREATE OR REPLACE VIEW vw_servidores_jogo AS
SELECT
	s.idServidor,
	s.regiaoServidor,
	s.statusServidor,
	s.capacidade_maxServidor,
	j.tituloJogo
FROM Servidor s
JOIN Jogo j ON j.idJogo = s.Jogo_idJogo;