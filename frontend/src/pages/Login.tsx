import { useState } from 'react'
import type { FormEvent } from 'react'
// useNavigate: troca de página pelo código (o Link troca por clique)
import { useNavigate } from 'react-router'
import { enviar } from '../api'
import { salvarToken } from '../auth'

// o que o Login recebe do App. "() => void" = uma função que não devolve nada
type LoginProps = {
  logado: boolean
  aoEntrar: () => void
  aoSair: () => void
}

export function Login({ logado, aoEntrar, aoSair }: LoginProps) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navegar = useNavigate() // ex.: navegar('/') vai para o catálogo

  async function entrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault() // não recarrega a página
    setErro('')
    setEnviando(true)
    try {
      // a API devolve { token: '...' }; as chaves no const tiram o token de dentro
      const { token } = await enviar<{ token: string }>('/auth/login', { email, senha })
      salvarToken(token)
      aoEntrar()
      navegar('/')
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Erro inesperado.')
    } finally {
      setEnviando(false)
    }
  }

  // Se já está logado, mostra outra coisa no lugar do formulário.
  // Este "if" fica DEPOIS de todos os useState, que precisam rodar sempre
  if (logado) {
    return (
      <div className="space-y-4">
        <p>Você já está logado.</p>
        <button onClick={aoSair} className="rounded bg-slate-700 px-4 py-2">
          Sair
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={entrar} className="max-w-sm space-y-4">
      <h2 className="text-2xl font-bold">Entrar</h2>

      <label className="block">
        <span className="text-sm text-slate-300">E-mail</span>
        <input
          type="email"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          className="mt-1 w-full rounded bg-slate-800 p-2"
        />
      </label>

      <label className="block">
        <span className="text-sm text-slate-300">Senha</span>
        <input
          type="password"
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          className="mt-1 w-full rounded bg-slate-800 p-2"
        />
      </label>

      {erro && <p className="text-red-400">{erro}</p>}

      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-emerald-500 px-4 py-2 font-semibold text-slate-900 disabled:opacity-50"
      >
        {enviando ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  )
}