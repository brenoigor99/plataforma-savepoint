import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { API_URL } from '../api' // endereço base da API
import { JogoCard } from '../components/JogoCard'

// O formato de cada jogo que o GET /jogos devolve
// "string | null" significa: texto OU vazio (nem todo jogo tem classificação)
type Jogo = {
  id: number
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string | null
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

  return (
    <div>
      {/* "a && b": mostra b somente se a for verdadeiro */}
      {carregando && <p className="text-slate-400">Carregando...</p>}
      {erro && <p className="text-red-400">{erro}</p>}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* map: transforma cada jogo da lista em um link com um cartão dentro */}
        {jogos.map((jogo) => (
          // key: etiqueta única que o React exige em listas; vai no elemento de fora
          <Link key={jogo.id} to={`/jogos/${jogo.id}`}>
            <JogoCard
              id={jogo.id}
              titulo={jogo.titulo}
              desenvolvedora={jogo.desenvolvedora}
              preco={jogo.preco}
              // ?? usa '-' se a classificação vier vazia
              classificacao={jogo.classificacao ?? '-'}
            />
          </Link>
        ))}
      </section>
    </div>
  )
}