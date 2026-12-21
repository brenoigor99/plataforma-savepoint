import { useEffect, useState } from 'react'
// useParams: lê as partes variáveis do endereço (o :id)
import { Link, useParams } from 'react-router'
import { API_URL } from '../api'

// Só os campos que esta tela usa (a API devolve mais coisas)
type Jogo = {
  id: number
  titulo: string
  preco: string
}

export function JogoDetalhe() {
  // Se o endereço é /jogos/2, então id vale '2' (sempre texto)
  const { id } = useParams()

  // null = "ainda não chegou". O tipo "Jogo | null" diz: ou é um jogo, ou é vazio
  const [jogo, setJogo] = useState<Jogo | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregar() {
      try {
        const resposta = await fetch(`${API_URL}/jogos/${id}`)

        // Nossa API responde 404 quando o jogo não existe
        if (resposta.status === 404) {
          setErro('Jogo não encontrado.')
          return // sai da função (o finally ainda roda)
        }
        if (!resposta.ok) {
          throw new Error('Falha ao buscar o jogo')
        }
        setJogo(await resposta.json())
      } catch {
        setErro('Não foi possível carregar o jogo.')
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [id]) // roda de novo se o id mudar (ex.: ir de /jogos/1 para /jogos/2)

  return (
    <div>
      <Link to="/" className="text-sm text-emerald-400">
        ← Voltar ao catálogo
      </Link>

      {carregando && <p className="mt-4 text-slate-400">Carregando...</p>}
      {erro && <p className="mt-4 text-red-400">{erro}</p>}

      {/* Só desenha este bloco depois que o jogo chegou (jogo deixou de ser null) */}
      {jogo && (
        <div className="mt-4">
          <h2 className="text-2xl font-bold">{jogo.titulo}</h2>
          <p className="mt-2 font-bold text-emerald-400">R$ {jogo.preco}</p>
        </div>
      )}
    </div>
  )
}