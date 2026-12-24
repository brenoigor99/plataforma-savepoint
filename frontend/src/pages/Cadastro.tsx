import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { enviar } from '../api'

export function Cadastro() {
  // 1. COMPLETE: crie os useState para nickname, email, senha (todos ''),
  //    erro ('') e enviando (false)
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const navegar = useNavigate()

  async function cadastrar(evento: FormEvent<HTMLFormElement>) {
    // 2. COMPLETE:
    evento.preventDefault()
    setErro('')
    setEnviando(true)

    try {
        await enviar('/auth/register', { nickname, email, senha})
        navegar('/login')
    } catch (falha) {
        setErro(falha instanceof Error ? falha.message : 'Erro inesperado.')
    } finally {
        setEnviando(false)
    }
    // - evite o reload da página com evento.preventDefault()
    // - limpe o erro e marque enviando = true
    // - no try: chame await enviar('/auth/register', { nickname, email, senha })
    //           e depois chame navegar('/login')
    // - no catch (falha): salve a mensagem em setErro(...) igual ao Login.tsx
    // - no finally: volte setEnviando(false)
  }

  return (
    <form onSubmit={cadastrar} className="max-w-sm space-y-4">
      <h2 className="text-2xl font-bold">Criar conta</h2>

      {/* 3. COMPLETE: crie os 3 campos (Nickname type="text", E-mail type="email", Senha type="password")
          ligando value e onChange em cada useState.
          Dica: você pode colocar minLength={3} no nickname e minLength={8} na senha */}
      <label className="block">
        <span className="text-sm text-slate-300">Nickname</span>
        <input
          type="text"
          minLength={3}
          value={nickname}
          onChange={(evento) => setNickname(evento.target.value)}
          className="mt-1 w-full rounded bg-slate-800 p-2"
        />
      </label>
      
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
          minLength={8}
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
        {enviando ? 'Cadastrando...' : 'Criar conta'}
      </button>

      <p className="text-sm text-slate-400">
        Já tem conta?{' '}
        <Link to="/login" className="text-emerald-400 hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  )
}