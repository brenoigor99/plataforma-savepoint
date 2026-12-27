import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { buscar } from './api'
import { lerToken, removerToken } from './auth'
import { Catalogo } from './pages/Catalogo'
import { JogoDetalhe } from './pages/JogoDetalhe'
import { Login } from './pages/Login'
import { Cadastro } from './pages/Cadastro'
import { RotaProtegida } from './components/RotaProtegida'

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

    buscar<UsuarioMe>('/auth/me')
    .then((usuario) => {
      setNickname(usuario.nickname)
    })
    .catch((falha: Error) => {
      if (falha.message === 'HTTP 401'){
        sair()
      }
    })
  }, [logado])

  return (
    <div className="mx-auto min-h-screen max-w-5xl px-4 py-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-borda pb-4">
        {/* o logo leva ao catálogo */}
        <Link to="/" className="flex items-center gap-3 font-titulo text-2xl font-bold">
          {/* losango com brilho (só enfeite) */}
          <span aria-hidden="true" className="size-3 rotate-45 bg-brasa shadow-[0_0_16px] shadow-brasa" />
          SavePoint
        </Link>

        {/* menu: muda conforme o usuário está logado ou não */}
        <nav className="flex items-center gap-4 text-sm">
          {logado ? (
            <>
              {nickname && <span className="text-suave">Olá, {nickname}</span>}
              <button onClick={sair} className="cursor-pointer text-brasa">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-brasa">
                Entrar
              </Link>
              <Link to="/cadastro" className="botao">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* main: o conteúdo que muda de acordo com o endereço */}
      <main>
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/jogos/:id" element={<JogoDetalhe />} />
          <Route path="/login" element={<Login logado={logado} aoEntrar={entrar} aoSair={sair} />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route
            path="/biblioteca"
            element={
              <RotaProtegida logado={logado}>
                <p>Área protegida: Minha Biblioteca</p>
              </RotaProtegida>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App