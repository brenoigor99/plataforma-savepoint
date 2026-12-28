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

  return (
    <div>
      <h1 className="mb-6 font-titulo text-3xl font-bold">Catálogo</h1>

      {carregando && <p className="text-suave">Carregando...</p>}
      {erro && <p className="text-red-400">{erro}</p>}

      {/* só existe se a lista tiver algum jogo */}
      {destaque && (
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
      {/* os demais, um por linha */}
      <section className="flex flex-col gap-3">
        {outros.map((jogo) => (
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
  )
}