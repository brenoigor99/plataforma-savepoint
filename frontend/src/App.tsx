import { useEffect, useState } from 'react'
import { JogoCard } from './components/JogoCard'

// o formato de cada jogo que a API devolve
type Jogo = {
  id: number
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string | null
}

function App() {
  // [valor atual, função para mudar o valor] = useState(valor inicial)
  const [jogos, setJogos] = useState<Jogo[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // roda uma vez, quando a página abre (por causa do [] no final)
  useEffect(() => {
    async function carregar() {
      try {
        const resposta = await fetch('http://localhost:3000/jogos')
        if (!resposta.ok) {
          throw new Error('Falha ao buscar os jogos')
        }
        setJogos(await resposta.json()) // guarda os jogos: a tela se redesenha
      } catch {
        setErro('Não foi possível carregar os jogos.')
      } finally {
        setCarregando(false) // deu certo ou errado, terminou de carregar
      }
    }
    carregar()
  }, [])

  return (
    <main className="min-h-screen bg-slate-900 p-8 text-white">
      <h1 className="text-3xl font-bold">SavePoint</h1>
      <p className="mt-2 text-slate-300">Sua plataforma de jogos.</p>

      {carregando && <p className="mt-6 text-slate-400">Carregando...</p>}
      {erro && <p className="mt-6 text-red-400">{erro}</p>}

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {jogos.map((jogo) => (
          <JogoCard
            key={jogo.id}
            titulo={jogo.titulo}
            desenvolvedora={jogo.desenvolvedora}
            preco={jogo.preco}
            classificacao={jogo.classificacao ?? '-'}
          />
        ))}
      </section>
    </main>
  )
}

export default App