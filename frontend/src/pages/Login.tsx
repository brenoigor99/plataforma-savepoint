import { useState } from 'react'
// FormEvent é só o TIPO do evento de envio do formulário (por isso "import type")
import type { FormEvent } from 'react'
import { enviar } from '../api'

export function Login() {
  // Uma memória para cada coisa que muda na tela
  const [email, setEmail] = useState('') // o que está digitado no campo e-mail
  const [senha, setSenha] = useState('') // o que está digitado no campo senha
  const [erro, setErro] = useState('') // mensagem de erro ('' = nenhuma)
  const [mensagem, setMensagem] = useState('') // mensagem de sucesso
  const [enviando, setEnviando] = useState(false) // true enquanto espera a API

  // Roda quando o formulário é enviado
  async function entrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault() // sem isto, o navegador recarregaria a página
    setErro('') // limpa os avisos da tentativa anterior
    setMensagem('')
    setEnviando(true)
    try {
      // POST /auth/login com os dois campos; <{ token: string }> diz o que esperamos de volta
      await enviar<{ token: string }>('/auth/login', { email, senha })
      setMensagem('Login feito com sucesso!') // o token será guardado na parte 2
    } catch (falha) {
      // a mensagem do erro vem da API (ou de "não conectou")
      setErro(falha instanceof Error ? falha.message : 'Erro inesperado.')
    } finally {
      setEnviando(false) // liberou o botão, com sucesso ou erro
    }
  }

  return (
    // onSubmit liga o formulário à função "entrar"
    <form onSubmit={entrar} className="max-w-sm space-y-4">
      <h2 className="text-2xl font-bold">Entrar</h2>

      <label className="block">
        <span className="text-sm text-slate-300">E-mail</span>
        <input
          type="email"
          value={email} // o campo SEMPRE mostra o que está na memória
          // a cada tecla, guardamos o novo texto na memória e o React redesenha
          onChange={(evento) => setEmail(evento.target.value)}
          className="mt-1 w-full rounded bg-slate-800 p-2"
        />
      </label>

      <label className="block">
        <span className="text-sm text-slate-300">Senha</span>
        <input
          type="password" // mostra bolinhas no lugar das letras
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          className="mt-1 w-full rounded bg-slate-800 p-2"
        />
      </label>

      {erro && <p className="text-red-400">{erro}</p>}
      {mensagem && <p className="text-emerald-400">{mensagem}</p>}

      <button
        type="submit" // dispara o onSubmit do formulário
        disabled={enviando} // desativa o botão enquanto espera a API
        className="rounded bg-emerald-500 px-4 py-2 font-semibold text-slate-900 disabled:opacity-50"
      >
        {enviando ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  )
}