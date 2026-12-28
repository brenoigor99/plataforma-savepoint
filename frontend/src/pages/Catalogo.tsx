import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { API_URL } from '../api'
import { fundoCapa, formatarPreco } from '../JogoVisual'
import { JogoLinha } from '../components/JogoLinha'

type Jogo = {
  id: number
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string | null
  descricao: string | null
  generos: string[]
}

export function Catalogo() {
  const [jogos, setJogos] = useState<Jogo[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  // agora é uma LISTA; vazia = todos
  const [generosMarcados, setGenerosMarcados] = useState<string[]>([])

  useEffect(() => {
    async function carregar() {
      try {
        const resposta = await fetch(`${API_URL}/jogos`)
        if (!resposta.ok) throw new Error('Falha ao buscar os jogos')
        setJogos(await resposta.json())
      } catch {
        setErro('Não foi possível carregar os jogos.')
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [])

  // roda quando uma caixinha é clicada
  function alternarGenero(nome: string) {

    if (generosMarcados.includes(nome)) {
      setGenerosMarcados(generosMarcados.filter((item) => item !== nome))
    } else {
      setGenerosMarcados([...generosMarcados, nome])
    }
  }

  const [destaque, ...outros] = jogos
  const todosGeneros = [...new Set(jogos.flatMap((jogo) => jogo.generos))].sort()

  const filtrados = jogos.filter((jogo) => {
    const combinaNome = jogo.titulo.toLowerCase().includes(busca.toLowerCase())
    const combinaGenero = generosMarcados.every((genero) => jogo.generos.includes(genero))
    return combinaNome && combinaGenero
  })

  const filtrando = busca !== '' || generosMarcados.length > 0
  const lista = filtrando ? filtrados : outros

  return (
    <div>
      <h1 className="mb-6 font-titulo text-3xl font-bold">Catálogo</h1>

      {carregando && <p className="text-suave">Carregando...</p>}
      {erro && <p className="text-red-400">{erro}</p>}

      {!filtrando && destaque && (
        <Link
          to={`/jogos/${destaque.id}`}
          className="mb-4 flex aspect-[4/3] flex-col items-start justify-end rounded-lg border border-borda p-6 hover:border-brasa sm:aspect-video"
          style={{ background: fundoCapa(destaque.id) }}
        >
          <p className="text-sm">Em destaque · {destaque.desenvolvedora}</p>
          <h2 className="font-titulo text-4xl font-bold">{destaque.titulo}</h2>
          <span className="botao mt-4">Ver jogo · {formatarPreco(destaque.preco)}</span>
        </Link>
      )}

      <div className="grid items-start gap-4 sm:grid-cols-[12rem_1fr]">
        <aside className="rounded-lg border border-borda bg-painel p-4">
          <input
            type="search"
            aria-label="Buscar por nome"
            placeholder="Buscar por nome"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full rounded bg-noite px-3 py-2 text-sm"
          />

          <h2 className="mt-4 mb-2 font-titulo font-bold">Gêneros</h2>
          <div className="flex flex-col gap-2 text-sm">
            {/* "Todos" fica marcado quando a lista está vazia */}
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="accent-brasa"
                checked={generosMarcados.length === 0}
                onChange={() => setGenerosMarcados([])}
              />
              Todos
            </label>

            {todosGeneros.map((nome) => (
              <label key={nome} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-brasa"
                  checked={generosMarcados.includes(nome)}
                  onChange={() => alternarGenero(nome)}
                />
                {nome}
              </label>
            ))}
          </div>
        </aside>

        <section className="flex flex-col gap-3">
          {!carregando && !erro && filtrando && lista.length === 0 && (
            <p className="text-suave">Nenhum jogo encontrado.</p>
          )}
          {lista.map((jogo) => (
            <Link key={jogo.id} to={`/jogos/${jogo.id}`}>
              <JogoLinha {...jogo} />
            </Link>
          ))}
        </section>
      </div>
    </div>
  )
}