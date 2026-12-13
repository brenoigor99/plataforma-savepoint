--
-- PostgreSQL database dump
--

\restrict ZqPRa3lgampzbj0NvoufKoZ2hNrtXRODBYGRaH7KXoVkubYObBxANerIGn9tuCN

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-12-12 01:48:19

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 246 (class 1255 OID 19598)
-- Name: fn_biblioteca_padroes(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_biblioteca_padroes() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.fn_biblioteca_padroes() OWNER TO postgres;

--
-- TOC entry 250 (class 1255 OID 19606)
-- Name: fn_item_compra_atualiza_valor(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_item_compra_atualiza_valor() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.fn_item_compra_atualiza_valor() OWNER TO postgres;

--
-- TOC entry 249 (class 1255 OID 19604)
-- Name: fn_item_compra_biblioteca(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_item_compra_biblioteca() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.fn_item_compra_biblioteca() OWNER TO postgres;

--
-- TOC entry 248 (class 1255 OID 19602)
-- Name: fn_item_compra_dlc(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_item_compra_dlc() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.fn_item_compra_dlc() OWNER TO postgres;

--
-- TOC entry 247 (class 1255 OID 19600)
-- Name: fn_servidor_validacao(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_servidor_validacao() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.fn_servidor_validacao() OWNER TO postgres;

--
-- TOC entry 245 (class 1255 OID 19596)
-- Name: fn_usuario_data_cadastro(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_usuario_data_cadastro() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.data_cadastroUsuario IS NULL THEN
    NEW.data_cadastroUsuario := CURRENT_TIMESTAMP;
  END IF;

  NEW.emailUsuario := LOWER(TRIM(NEW.emailUsuario));

  RETURN NEW;
END;
$$;


ALTER FUNCTION public.fn_usuario_data_cadastro() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 232 (class 1259 OID 19473)
-- Name: avaliacao; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.avaliacao (
    usuario_idusuario integer NOT NULL,
    jogo_idjogo integer NOT NULL,
    comentarioavaliacao text,
    dataavaliacao timestamp without time zone,
    votosutilavaliacao boolean
);


ALTER TABLE public.avaliacao OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 19453)
-- Name: biblioteca; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.biblioteca (
    usuario_idusuario integer NOT NULL,
    jogo_idjogo integer NOT NULL,
    data_compra date NOT NULL,
    horas_jogadas numeric(8,1),
    status_jogo character varying(20)
);


ALTER TABLE public.biblioteca OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 19422)
-- Name: compra; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.compra (
    idcompra integer NOT NULL,
    usuario_idusuario integer NOT NULL,
    datacompra timestamp without time zone NOT NULL,
    valorcompra numeric(10,2),
    metodo_pagamentocompra character varying(30)
);


ALTER TABLE public.compra OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 19421)
-- Name: compra_idcompra_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.compra_idcompra_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.compra_idcompra_seq OWNER TO postgres;

--
-- TOC entry 5170 (class 0 OID 0)
-- Dependencies: 227
-- Name: compra_idcompra_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.compra_idcompra_seq OWNED BY public.compra.idcompra;


--
-- TOC entry 230 (class 1259 OID 19438)
-- Name: conquista; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conquista (
    idconquista integer NOT NULL,
    jogo_idjogo integer NOT NULL,
    nomeconquista character varying(100) NOT NULL,
    descricaoconquista character varying(255),
    xpconquista integer
);


ALTER TABLE public.conquista OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 19437)
-- Name: conquista_idconquista_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.conquista_idconquista_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.conquista_idconquista_seq OWNER TO postgres;

--
-- TOC entry 5171 (class 0 OID 0)
-- Dependencies: 229
-- Name: conquista_idconquista_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.conquista_idconquista_seq OWNED BY public.conquista.idconquista;


--
-- TOC entry 234 (class 1259 OID 19513)
-- Name: conquista_usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conquista_usuario (
    usuario_idusuario integer NOT NULL,
    conquista_idconquista integer NOT NULL,
    data_hora_desbloqueio timestamp without time zone NOT NULL
);


ALTER TABLE public.conquista_usuario OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 19380)
-- Name: desenvolvedora; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.desenvolvedora (
    iddesenvolvedora integer NOT NULL,
    nomedesenvolvedora character varying(100) NOT NULL,
    paisdesenvolvedora character varying(60),
    sitedesenvolvedora character varying(200)
);


ALTER TABLE public.desenvolvedora OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 19379)
-- Name: desenvolvedora_iddesenvolvedora_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.desenvolvedora_iddesenvolvedora_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.desenvolvedora_iddesenvolvedora_seq OWNER TO postgres;

--
-- TOC entry 5172 (class 0 OID 0)
-- Dependencies: 221
-- Name: desenvolvedora_iddesenvolvedora_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.desenvolvedora_iddesenvolvedora_seq OWNED BY public.desenvolvedora.iddesenvolvedora;


--
-- TOC entry 236 (class 1259 OID 19534)
-- Name: dlc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dlc (
    iddlc integer NOT NULL,
    jogo_idjogo integer NOT NULL,
    titulodlc character varying(150) NOT NULL,
    precodlc numeric(10,2) NOT NULL
);


ALTER TABLE public.dlc OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 19533)
-- Name: dlc_iddlc_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.dlc_iddlc_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.dlc_iddlc_seq OWNER TO postgres;

--
-- TOC entry 5173 (class 0 OID 0)
-- Dependencies: 235
-- Name: dlc_iddlc_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.dlc_iddlc_seq OWNED BY public.dlc.iddlc;


--
-- TOC entry 220 (class 1259 OID 19371)
-- Name: genero; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.genero (
    idgenero integer NOT NULL,
    nomegenero character varying(50) NOT NULL
);


ALTER TABLE public.genero OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 19370)
-- Name: genero_idgenero_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.genero_idgenero_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.genero_idgenero_seq OWNER TO postgres;

--
-- TOC entry 5174 (class 0 OID 0)
-- Dependencies: 219
-- Name: genero_idgenero_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.genero_idgenero_seq OWNED BY public.genero.idgenero;


--
-- TOC entry 240 (class 1259 OID 19569)
-- Name: item_compra; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.item_compra (
    iditem_compra integer NOT NULL,
    jogo_idjogo integer,
    dlc_iddlc integer,
    compra_idcompra integer NOT NULL,
    preco_pago numeric(10,2) NOT NULL,
    CONSTRAINT ck_item_jogo_ou_dlc CHECK (((jogo_idjogo IS NULL) <> (dlc_iddlc IS NULL)))
);


ALTER TABLE public.item_compra OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 19568)
-- Name: item_compra_iditem_compra_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.item_compra_iditem_compra_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.item_compra_iditem_compra_seq OWNER TO postgres;

--
-- TOC entry 5175 (class 0 OID 0)
-- Dependencies: 239
-- Name: item_compra_iditem_compra_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.item_compra_iditem_compra_seq OWNED BY public.item_compra.iditem_compra;


--
-- TOC entry 226 (class 1259 OID 19403)
-- Name: jogo; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.jogo (
    idjogo integer NOT NULL,
    desenvolvedora_iddesenvolvedora integer NOT NULL,
    titulojogo character varying(150) NOT NULL,
    descricaojogo text,
    precojogo numeric(10,2) NOT NULL,
    data_lancamentojogo date,
    classificacao_indicativajogo character varying(10),
    multiplayerjogo boolean
);


ALTER TABLE public.jogo OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 19494)
-- Name: jogo_genero; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.jogo_genero (
    jogo_idjogo integer NOT NULL,
    genero_idgenero integer NOT NULL
);


ALTER TABLE public.jogo_genero OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 19402)
-- Name: jogo_idjogo_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.jogo_idjogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.jogo_idjogo_seq OWNER TO postgres;

--
-- TOC entry 5176 (class 0 OID 0)
-- Dependencies: 225
-- Name: jogo_idjogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.jogo_idjogo_seq OWNED BY public.jogo.idjogo;


--
-- TOC entry 238 (class 1259 OID 19551)
-- Name: servidor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.servidor (
    idservidor integer NOT NULL,
    jogo_idjogo integer NOT NULL,
    regiaoservidor character varying(30) NOT NULL,
    statusservidor character varying(20) NOT NULL,
    capacidade_maxservidor integer NOT NULL
);


ALTER TABLE public.servidor OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 19550)
-- Name: servidor_idservidor_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.servidor_idservidor_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.servidor_idservidor_seq OWNER TO postgres;

--
-- TOC entry 5177 (class 0 OID 0)
-- Dependencies: 237
-- Name: servidor_idservidor_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.servidor_idservidor_seq OWNED BY public.servidor.idservidor;


--
-- TOC entry 224 (class 1259 OID 19389)
-- Name: usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario (
    idusuario integer NOT NULL,
    nicknameusuario character varying(50) NOT NULL,
    emailusuario character varying(150) NOT NULL,
    senhausuario character varying(255) NOT NULL,
    paisusuario character varying(50),
    data_cadastrousuario timestamp without time zone NOT NULL
);


ALTER TABLE public.usuario OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 19388)
-- Name: usuario_idusuario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_idusuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuario_idusuario_seq OWNER TO postgres;

--
-- TOC entry 5178 (class 0 OID 0)
-- Dependencies: 223
-- Name: usuario_idusuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_idusuario_seq OWNED BY public.usuario.idusuario;


--
-- TOC entry 242 (class 1259 OID 19612)
-- Name: vw_biblioteca_usuario; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_biblioteca_usuario AS
 SELECT u.idusuario,
    u.nicknameusuario,
    j.titulojogo,
    b.data_compra,
    b.horas_jogadas,
    b.status_jogo
   FROM ((public.biblioteca b
     JOIN public.usuario u ON ((u.idusuario = b.usuario_idusuario)))
     JOIN public.jogo j ON ((j.idjogo = b.jogo_idjogo)));


ALTER VIEW public.vw_biblioteca_usuario OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 19608)
-- Name: vw_catalogo_jogos; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_catalogo_jogos AS
 SELECT j.idjogo,
    j.titulojogo,
    d.nomedesenvolvedora,
    j.precojogo,
    j.data_lancamentojogo,
    j.classificacao_indicativajogo
   FROM (public.jogo j
     JOIN public.desenvolvedora d ON ((d.iddesenvolvedora = j.desenvolvedora_iddesenvolvedora)));


ALTER VIEW public.vw_catalogo_jogos OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 19617)
-- Name: vw_jogos_por_genero; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_jogos_por_genero AS
 SELECT j.idjogo,
    j.titulojogo,
    g.idgenero,
    g.nomegenero
   FROM ((public.jogo_genero jg
     JOIN public.jogo j ON ((j.idjogo = jg.jogo_idjogo)))
     JOIN public.genero g ON ((g.idgenero = jg.genero_idgenero)));


ALTER VIEW public.vw_jogos_por_genero OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 19621)
-- Name: vw_servidores_jogo; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_servidores_jogo AS
 SELECT s.idservidor,
    s.regiaoservidor,
    s.statusservidor,
    s.capacidade_maxservidor,
    j.titulojogo
   FROM (public.servidor s
     JOIN public.jogo j ON ((j.idjogo = s.jogo_idjogo)));


ALTER VIEW public.vw_servidores_jogo OWNER TO postgres;

--
-- TOC entry 4938 (class 2604 OID 19425)
-- Name: compra idcompra; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra ALTER COLUMN idcompra SET DEFAULT nextval('public.compra_idcompra_seq'::regclass);


--
-- TOC entry 4939 (class 2604 OID 19441)
-- Name: conquista idconquista; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conquista ALTER COLUMN idconquista SET DEFAULT nextval('public.conquista_idconquista_seq'::regclass);


--
-- TOC entry 4935 (class 2604 OID 19383)
-- Name: desenvolvedora iddesenvolvedora; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.desenvolvedora ALTER COLUMN iddesenvolvedora SET DEFAULT nextval('public.desenvolvedora_iddesenvolvedora_seq'::regclass);


--
-- TOC entry 4940 (class 2604 OID 19537)
-- Name: dlc iddlc; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dlc ALTER COLUMN iddlc SET DEFAULT nextval('public.dlc_iddlc_seq'::regclass);


--
-- TOC entry 4934 (class 2604 OID 19374)
-- Name: genero idgenero; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.genero ALTER COLUMN idgenero SET DEFAULT nextval('public.genero_idgenero_seq'::regclass);


--
-- TOC entry 4942 (class 2604 OID 19572)
-- Name: item_compra iditem_compra; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.item_compra ALTER COLUMN iditem_compra SET DEFAULT nextval('public.item_compra_iditem_compra_seq'::regclass);


--
-- TOC entry 4937 (class 2604 OID 19406)
-- Name: jogo idjogo; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jogo ALTER COLUMN idjogo SET DEFAULT nextval('public.jogo_idjogo_seq'::regclass);


--
-- TOC entry 4941 (class 2604 OID 19554)
-- Name: servidor idservidor; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.servidor ALTER COLUMN idservidor SET DEFAULT nextval('public.servidor_idservidor_seq'::regclass);


--
-- TOC entry 4936 (class 2604 OID 19392)
-- Name: usuario idusuario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario ALTER COLUMN idusuario SET DEFAULT nextval('public.usuario_idusuario_seq'::regclass);


--
-- TOC entry 4970 (class 2606 OID 19481)
-- Name: avaliacao avaliacao_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.avaliacao
    ADD CONSTRAINT avaliacao_pkey PRIMARY KEY (usuario_idusuario, jogo_idjogo);


--
-- TOC entry 4966 (class 2606 OID 19460)
-- Name: biblioteca biblioteca_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.biblioteca
    ADD CONSTRAINT biblioteca_pkey PRIMARY KEY (usuario_idusuario, jogo_idjogo);


--
-- TOC entry 4960 (class 2606 OID 19430)
-- Name: compra compra_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra
    ADD CONSTRAINT compra_pkey PRIMARY KEY (idcompra);


--
-- TOC entry 4963 (class 2606 OID 19446)
-- Name: conquista conquista_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conquista
    ADD CONSTRAINT conquista_pkey PRIMARY KEY (idconquista);


--
-- TOC entry 4978 (class 2606 OID 19520)
-- Name: conquista_usuario conquista_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conquista_usuario
    ADD CONSTRAINT conquista_usuario_pkey PRIMARY KEY (usuario_idusuario, conquista_idconquista);


--
-- TOC entry 4949 (class 2606 OID 19387)
-- Name: desenvolvedora desenvolvedora_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.desenvolvedora
    ADD CONSTRAINT desenvolvedora_pkey PRIMARY KEY (iddesenvolvedora);


--
-- TOC entry 4982 (class 2606 OID 19543)
-- Name: dlc dlc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dlc
    ADD CONSTRAINT dlc_pkey PRIMARY KEY (iddlc);


--
-- TOC entry 4945 (class 2606 OID 19378)
-- Name: genero genero_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.genero
    ADD CONSTRAINT genero_pkey PRIMARY KEY (idgenero);


--
-- TOC entry 4991 (class 2606 OID 19577)
-- Name: item_compra item_compra_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.item_compra
    ADD CONSTRAINT item_compra_pkey PRIMARY KEY (iditem_compra);


--
-- TOC entry 4976 (class 2606 OID 19500)
-- Name: jogo_genero jogo_genero_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jogo_genero
    ADD CONSTRAINT jogo_genero_pkey PRIMARY KEY (jogo_idjogo, genero_idgenero);


--
-- TOC entry 4958 (class 2606 OID 19414)
-- Name: jogo jogo_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jogo
    ADD CONSTRAINT jogo_pkey PRIMARY KEY (idjogo);


--
-- TOC entry 4986 (class 2606 OID 19561)
-- Name: servidor servidor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.servidor
    ADD CONSTRAINT servidor_pkey PRIMARY KEY (idservidor);


--
-- TOC entry 4947 (class 2606 OID 19630)
-- Name: genero uq_genero_nome; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.genero
    ADD CONSTRAINT uq_genero_nome UNIQUE (nomegenero);


--
-- TOC entry 4951 (class 2606 OID 19628)
-- Name: usuario uq_usuario_email; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT uq_usuario_email UNIQUE (emailusuario);


--
-- TOC entry 4953 (class 2606 OID 19626)
-- Name: usuario uq_usuario_nickname; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT uq_usuario_nickname UNIQUE (nicknameusuario);


--
-- TOC entry 4955 (class 2606 OID 19401)
-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (idusuario);


--
-- TOC entry 4973 (class 1259 OID 19512)
-- Name: ifk_classifica; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_classifica ON public.jogo_genero USING btree (genero_idgenero);


--
-- TOC entry 4974 (class 1259 OID 19511)
-- Name: ifk_classificado_em; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_classificado_em ON public.jogo_genero USING btree (jogo_idjogo);


--
-- TOC entry 4987 (class 1259 OID 19593)
-- Name: ifk_contem; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_contem ON public.item_compra USING btree (compra_idcompra);


--
-- TOC entry 4979 (class 1259 OID 19531)
-- Name: ifk_desbloqueia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_desbloqueia ON public.conquista_usuario USING btree (usuario_idusuario);


--
-- TOC entry 4956 (class 1259 OID 19420)
-- Name: ifk_desenvolve; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_desenvolve ON public.jogo USING btree (desenvolvedora_iddesenvolvedora);


--
-- TOC entry 4980 (class 1259 OID 19532)
-- Name: ifk_e_desbloqueada_por; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_e_desbloqueada_por ON public.conquista_usuario USING btree (conquista_idconquista);


--
-- TOC entry 4971 (class 1259 OID 19492)
-- Name: ifk_escreve; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_escreve ON public.avaliacao USING btree (usuario_idusuario);


--
-- TOC entry 4967 (class 1259 OID 19472)
-- Name: ifk_esta_em; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_esta_em ON public.biblioteca USING btree (jogo_idjogo);


--
-- TOC entry 4984 (class 1259 OID 19567)
-- Name: ifk_hospeda; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_hospeda ON public.servidor USING btree (jogo_idjogo);


--
-- TOC entry 4964 (class 1259 OID 19452)
-- Name: ifk_oferece; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_oferece ON public.conquista USING btree (jogo_idjogo);


--
-- TOC entry 4968 (class 1259 OID 19471)
-- Name: ifk_possui; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_possui ON public.biblioteca USING btree (usuario_idusuario);


--
-- TOC entry 4961 (class 1259 OID 19436)
-- Name: ifk_realiza; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_realiza ON public.compra USING btree (usuario_idusuario);


--
-- TOC entry 4972 (class 1259 OID 19493)
-- Name: ifk_recebe; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_recebe ON public.avaliacao USING btree (jogo_idjogo);


--
-- TOC entry 4983 (class 1259 OID 19549)
-- Name: ifk_tem; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_tem ON public.dlc USING btree (jogo_idjogo);


--
-- TOC entry 4988 (class 1259 OID 19594)
-- Name: ifk_vendida_como; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_vendida_como ON public.item_compra USING btree (dlc_iddlc);


--
-- TOC entry 4989 (class 1259 OID 19595)
-- Name: ifk_vendido_como; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ifk_vendido_como ON public.item_compra USING btree (jogo_idjogo);


--
-- TOC entry 5009 (class 2620 OID 19599)
-- Name: biblioteca trg_biblioteca_padroes; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_biblioteca_padroes BEFORE INSERT OR UPDATE ON public.biblioteca FOR EACH ROW EXECUTE FUNCTION public.fn_biblioteca_padroes();


--
-- TOC entry 5011 (class 2620 OID 19605)
-- Name: item_compra trg_item_compra_biblioteca; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_item_compra_biblioteca AFTER INSERT ON public.item_compra FOR EACH ROW EXECUTE FUNCTION public.fn_item_compra_biblioteca();


--
-- TOC entry 5012 (class 2620 OID 19603)
-- Name: item_compra trg_item_compra_dlc; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_item_compra_dlc BEFORE INSERT ON public.item_compra FOR EACH ROW EXECUTE FUNCTION public.fn_item_compra_dlc();


--
-- TOC entry 5013 (class 2620 OID 19607)
-- Name: item_compra trg_item_compra_valor; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_item_compra_valor AFTER INSERT OR DELETE OR UPDATE ON public.item_compra FOR EACH ROW EXECUTE FUNCTION public.fn_item_compra_atualiza_valor();


--
-- TOC entry 5010 (class 2620 OID 19601)
-- Name: servidor trg_servidor_validacao; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_servidor_validacao BEFORE INSERT OR UPDATE ON public.servidor FOR EACH ROW EXECUTE FUNCTION public.fn_servidor_validacao();


--
-- TOC entry 5008 (class 2620 OID 19597)
-- Name: usuario trg_usuario_data_cadastro; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_usuario_data_cadastro BEFORE INSERT ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.fn_usuario_data_cadastro();


--
-- TOC entry 4997 (class 2606 OID 19487)
-- Name: avaliacao avaliacao_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.avaliacao
    ADD CONSTRAINT avaliacao_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


--
-- TOC entry 4998 (class 2606 OID 19482)
-- Name: avaliacao avaliacao_usuario_idusuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.avaliacao
    ADD CONSTRAINT avaliacao_usuario_idusuario_fkey FOREIGN KEY (usuario_idusuario) REFERENCES public.usuario(idusuario);


--
-- TOC entry 4995 (class 2606 OID 19466)
-- Name: biblioteca biblioteca_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.biblioteca
    ADD CONSTRAINT biblioteca_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


--
-- TOC entry 4996 (class 2606 OID 19461)
-- Name: biblioteca biblioteca_usuario_idusuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.biblioteca
    ADD CONSTRAINT biblioteca_usuario_idusuario_fkey FOREIGN KEY (usuario_idusuario) REFERENCES public.usuario(idusuario);


--
-- TOC entry 4993 (class 2606 OID 19431)
-- Name: compra compra_usuario_idusuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra
    ADD CONSTRAINT compra_usuario_idusuario_fkey FOREIGN KEY (usuario_idusuario) REFERENCES public.usuario(idusuario);


--
-- TOC entry 4994 (class 2606 OID 19447)
-- Name: conquista conquista_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conquista
    ADD CONSTRAINT conquista_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


--
-- TOC entry 5001 (class 2606 OID 19526)
-- Name: conquista_usuario conquista_usuario_conquista_idconquista_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conquista_usuario
    ADD CONSTRAINT conquista_usuario_conquista_idconquista_fkey FOREIGN KEY (conquista_idconquista) REFERENCES public.conquista(idconquista);


--
-- TOC entry 5002 (class 2606 OID 19521)
-- Name: conquista_usuario conquista_usuario_usuario_idusuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conquista_usuario
    ADD CONSTRAINT conquista_usuario_usuario_idusuario_fkey FOREIGN KEY (usuario_idusuario) REFERENCES public.usuario(idusuario);


--
-- TOC entry 5003 (class 2606 OID 19544)
-- Name: dlc dlc_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dlc
    ADD CONSTRAINT dlc_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


--
-- TOC entry 5005 (class 2606 OID 19578)
-- Name: item_compra item_compra_compra_idcompra_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.item_compra
    ADD CONSTRAINT item_compra_compra_idcompra_fkey FOREIGN KEY (compra_idcompra) REFERENCES public.compra(idcompra);


--
-- TOC entry 5006 (class 2606 OID 19583)
-- Name: item_compra item_compra_dlc_iddlc_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.item_compra
    ADD CONSTRAINT item_compra_dlc_iddlc_fkey FOREIGN KEY (dlc_iddlc) REFERENCES public.dlc(iddlc);


--
-- TOC entry 5007 (class 2606 OID 19588)
-- Name: item_compra item_compra_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.item_compra
    ADD CONSTRAINT item_compra_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


--
-- TOC entry 4992 (class 2606 OID 19415)
-- Name: jogo jogo_desenvolvedora_iddesenvolvedora_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jogo
    ADD CONSTRAINT jogo_desenvolvedora_iddesenvolvedora_fkey FOREIGN KEY (desenvolvedora_iddesenvolvedora) REFERENCES public.desenvolvedora(iddesenvolvedora);


--
-- TOC entry 4999 (class 2606 OID 19506)
-- Name: jogo_genero jogo_genero_genero_idgenero_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jogo_genero
    ADD CONSTRAINT jogo_genero_genero_idgenero_fkey FOREIGN KEY (genero_idgenero) REFERENCES public.genero(idgenero);


--
-- TOC entry 5000 (class 2606 OID 19501)
-- Name: jogo_genero jogo_genero_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jogo_genero
    ADD CONSTRAINT jogo_genero_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


--
-- TOC entry 5004 (class 2606 OID 19562)
-- Name: servidor servidor_jogo_idjogo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.servidor
    ADD CONSTRAINT servidor_jogo_idjogo_fkey FOREIGN KEY (jogo_idjogo) REFERENCES public.jogo(idjogo);


-- Completed on 2026-12-12 01:48:20

--
-- PostgreSQL database dump complete
--

\unrestrict ZqPRa3lgampzbj0NvoufKoZ2hNrtXRODBYGRaH7KXoVkubYObBxANerIGn9tuCN

