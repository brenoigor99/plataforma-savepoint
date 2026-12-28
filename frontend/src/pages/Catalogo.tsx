import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { API_URL } from '../api' // endereço base da API
import { fundoCapa, formatarPreco } from '../JogoVisual'
import { JogoLinha } from '../components/JogoLinha'

// O formato de cada jogo que o GET /jogos devolve
// "string | null" significa: texto OU vazio (nem todo jogo tem classificação)
type Jogo = {
  id: number
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string | null
  descricao: string | null
  generos: string[]
}

// Componente da tela do catálogo: uma função que devolve o que será desenhado
export function Catalogo() {
  // Três "memórias" do componente. Quando uma muda, o React redesenha a tela.
  const [jogos, setJogos] = useState<Jogo[]>([]) // a lista; começa vazia
  const [carregando, setCarregando] = useState(true) // true = ainda buscando
  const [erro, setErro] = useState('') // '' = sem erro
  const [busca, setBusca] = useState('') // texto digitado
  const [genero, setGenero] = useState('') // '' = todos

  // useEffect: código que roda DEPOIS de a tela aparecer (aqui, buscar os jogos)
  useEffect(() => {
    async function carregar() {
      try {
        // faz o pedido à API e espera a resposta
        const resposta = await fetch(`${API_URL}/jogos`)
        // ok = false quando a API respondeu 400, 404, 500...
        if (!resposta.ok) {
          throw new Error('Falha ao buscar os jogos') // vai direto para o catch
        }
        // converte o JSON da resposta em lista e guarda no estado → a tela atualiza
        setJogos(await resposta.json())
      } catch {
        // API fora do ar, bloqueio de CORS ou o erro lançado acima
        setErro('Não foi possível carregar os jogos.')
      } finally {
        setCarregando(false) // com sucesso ou erro, acabou a espera
      }
    }
    carregar()
  }, []) // [] = rode só uma vez, quando a página abre

  // o 1º jogo vai para o destaque; "...outros" junta o restante
    const [destaque, ...outros] = jogos

  // gêneros sem repetição: flatMap junta as listas, Set remove duplicados
  const todosGeneros = [...new Set(jogos.flatMap((jogo) => jogo.generos))].sort()

  const filtrados = jogos.filter((jogo) => {
    const combinaNome = jogo.titulo.toLowerCase().includes(busca.toLowerCase()) // o título contém a busca?
    const combinaGenero = genero === '' || jogo.generos.includes(genero) // sem gênero escolhido, ou o jogo tem o gênero?
    return combinaNome && combinaGenero
  })

  // sem filtro: destaque + os outros. Com filtro: só o resultado
  const filtrando = busca !== '' || genero !== ''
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

      {/* duas colunas: filtros e lista */}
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
          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-start">
            {todosGeneros.map((nome) => (
              <button
                key={nome}
                // clicar de novo no mesmo gênero desmarca
                onClick={() => setGenero(genero === nome ? '' : nome)}
                aria-pressed={genero === nome}
                className={`cursor-pointer text-sm ${genero === nome ? 'font-semibold text-brasa' : 'text-suave'}`}
              >
                {nome}
              </button>
            ))}
          </div>
        </aside>

        <section className="flex flex-col gap-3">
          {!carregando && !erro && filtrando && lista.length === 0 && (
            <p className="text-suave">Nenhum jogo encontrado.</p>
          )}
          {lista.map((jogo) => (
            <Link key={jogo.id} to={`/jogos/${jogo.id}`}>
              <JogoLinha
                id={jogo.id}
                titulo={jogo.titulo}
                desenvolvedora={jogo.desenvolvedora}
                descricao={jogo.descricao}
                generos={jogo.generos}
                preco={jogo.preco}
              />
            </Link>
          ))}
        </section>
      </div>
    </div>
  )
}
