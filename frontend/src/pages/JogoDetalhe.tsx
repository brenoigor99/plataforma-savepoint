import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { buscar } from '../api'
import { Compra } from '../components/Compra'

// O formato de cada coisa que a API devolve (só os campos que usamos)
type Jogo = { id: number; titulo: string; preco: string }
type Dlc = { id: number; titulo: string; preco: string }
// descricao e xp podem vir vazios no banco, por isso "| null"
type Conquista = { id: number; nome: string; descricao: string | null; xp: number | null }
type Servidor = { id: number; regiao: string; status: string; capacidade: number }
type Genero = { id: number; nome: string }

// Tudo o que a página precisa, junto em um objeto só
type Dados = {
  jogo: Jogo
  dlcs: Dlc[] // "Dlc[]" = uma lista de Dlc
  conquistas: Conquista[]
  servidores: Servidor[]
  generos: Genero[]
}

export function JogoDetalhe() {
  // lê o :id do endereço (/jogos/2 → '2')
  const { id } = useParams()

  // null = "os dados ainda não chegaram"
  const [dados, setDados] = useState<Dados | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregar() {
      try {
        // Promise.all dispara as buscas ao mesmo tempo e espera TODAS terminarem.
        // O resultado vem em uma lista, na MESMA ordem das buscas, e a
        // desestruturação [a, b, c] dá um nome a cada posição.
        const [jogo, dlcs, conquistas, servidores, generos] = await Promise.all([
          buscar<Jogo>(`/jogos/${id}`),
          buscar<Dlc[]>(`/jogos/${id}/dlcs`),
          buscar<Conquista[]>(`/jogos/${id}/conquistas`),
          buscar<Servidor[]>(`/jogos/${id}/servidores`),
          buscar<Genero[]>(`/jogos/${id}/generos`),
        ])
        // guarda tudo junto; ao mudar o estado, o React redesenha a tela
        setDados({ jogo, dlcs, conquistas, servidores, generos })
      } catch (e) {
        // instanceof Error confere se "falha" é mesmo um erro, antes de ler a mensagem
        if (e instanceof Error && e.message === 'HTTP 404') {
          setErro('Jogo não encontrado.') // o jogo não existe
        } else {
          setErro('Não foi possível carregar o jogo.') // API fora do ar, CORS, 500...
        }
      } finally {
        setCarregando(false) // terminou, com sucesso ou erro
      }
    }
    carregar()
  }, [id]) // roda de novo se o id mudar

  return (
    <div>
      <Link to="/" className="text-sm text-emerald-400">
        ← Voltar ao catálogo
      </Link>

      {carregando && <p className="mt-4 text-slate-400">Carregando...</p>}
      {erro && <p className="mt-4 text-red-400">{erro}</p>}

      {/* Só desenha depois que os dados chegaram */}
      {dados && (
        <div className="mt-4">
          <h2 className="text-2xl font-bold">{dados.jogo.titulo}</h2>
          <p className="mt-2 font-bold text-emerald-400">R$ {dados.jogo.preco}</p>
          <Compra tipo="jogo" id={dados.jogo.id} />

          <section className="mt-6">
            <h3 className="text-lg font-semibold">Gêneros</h3>
            {/* lista vazia = jogo sem genero: mostramos um aviso */}
            {dados.generos.length === 0 && <p className="text-slate-400">Nenhum gênero.</p>}
            <ul className="mt-2 space-y-1">
              {/* map: um <li> para cada Genero (se a lista estiver vazia, nada é desenhado) */}
              {dados.generos.map((genero) => (
                <li key={genero.id}>
                  {genero.nome}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="text-lg font-semibold">DLCs</h3>
            {/* lista vazia = jogo sem DLC: mostramos um aviso */}
            {dados.dlcs.length === 0 && <p className="text-slate-400">Nenhuma DLC.</p>}
            <ul className="mt-2 space-y-1">
              {/* map: um <li> para cada DLC (se a lista estiver vazia, nada é desenhado) */}
              {dados.dlcs.map((dlc) => (
                <li key={dlc.id}>
                  {dlc.titulo} · <span className="text-emerald-400">R$ {dlc.preco}</span>
                  <Compra tipo='dlc' id={dlc.id} />
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="text-lg font-semibold">Conquistas</h3>
            {dados.conquistas.length === 0 && <p className="text-slate-400">Nenhuma conquista.</p>}
            <ul className="mt-2 space-y-1">
              {dados.conquistas.map((c) => (
                <li key={c.id}>
                  {/* c.xp ?? 0: se o XP vier vazio, mostra 0 */}
                  {c.nome} <span className="text-slate-400">({c.xp ?? 0} XP)</span>
                  <p className="text-sm text-slate-400">{c.descricao}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="text-lg font-semibold">Servidores</h3>
            {dados.servidores.length === 0 && <p className="text-slate-400">Sem servidores.</p>}
            <ul className="mt-2 space-y-1">
              {dados.servidores.map((s) => (
                <li key={s.id}>
                  {s.regiao} · {s.status} · {s.capacidade} jogadores
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}