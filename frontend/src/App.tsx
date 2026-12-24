import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { buscar } from './api'
import { lerToken, removerToken } from './auth'
import { Catalogo } from './pages/Catalogo'
import { JogoDetalhe } from './pages/JogoDetalhe'
import { Login } from './pages/Login'

// Formato que o GET /auth/me devolve
type UsuarioMe = {
  id: number
  nickname: string
  email: string
}

function App() {
  const [logado, setLogado] = useState(lerToken() !== null)
  const [nickname, setNickname] = useState('')

  function entrar() {
    setLogado(true)
  }

  function sair() {
    removerToken()
    setLogado(false)
    setNickname('')
  }

  // Roda sempre que "logado" mudar (ao abrir a página, ao entrar ou ao sair)
  useEffect(() => {
    if (!logado) {
      setNickname('')
      return
    }

    // COMPLETE AQUI:
    // 1. Chame buscar<UsuarioMe>('/auth/me')
    buscar<UsuarioMe>('/auth/me')
    .then((usuario) => {
      setNickname(usuario.nickname)
    })
    .catch(() => {
      sair()
    })
    // 2. No .then((usuario) => ...), salve usuario.nickname com setNickname
    // 3. No .catch(() => ...), chame sair() (se o token venceu/deu 401, desloga limpo)
  }, [logado])

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <header className="mb-6">
        <Link to="/" className="text-3xl font-bold">
          SavePoint
        </Link>
        <p className="mt-2 text-slate-300">Sua plataforma de jogos.</p>
        <nav className="mt-3 flex items-center gap-4">
          {logado ? (
            <>
              {nickname && <span className="text-sm text-slate-300">Olá, {nickname}</span>}              
              <button onClick={sair} className="text-sm text-emerald-400">
                Sair
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm text-emerald-400">
              Entrar
            </Link>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Catalogo />} />
        <Route path="/jogos/:id" element={<JogoDetalhe />} />
        <Route path="/login" element={<Login logado={logado} aoEntrar={entrar} aoSair={sair} />} />
      </Routes>
    </div>
  )
}

export default App