import { useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { lerToken, removerToken } from './auth'
import { Catalogo } from './pages/Catalogo'
import { JogoDetalhe } from './pages/JogoDetalhe'
import { Login } from './pages/Login'

function App() {
  // a memória subiu para cá; começa true se já houver um token guardado
  const [logado, setLogado] = useState(lerToken() !== null)

  // a "campainha" que o Login vai tocar quando o login der certo
  function entrar() {
    setLogado(true)
  }

  function sair() {
    // TODO 1: duas linhas, como você fez no Login
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <header className="mb-6">
        <Link to="/" className="text-3xl font-bold">
          SavePoint
        </Link>
        <p className="mt-2 text-slate-300">Sua plataforma de jogos.</p>
        <nav className="mt-3">
          {/* TODO 2: troque este Link por um ternário:
              se logado, um <button onClick={sair}>Sair</button>; senão, este Link */}
          <Link to="/login" className="text-sm text-emerald-400">
            Entrar
          </Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Catalogo />} />
        <Route path="/jogos/:id" element={<JogoDetalhe />} />
        {/* o Login recebe um dado (logado) e duas funções */}
        <Route path="/login" element={<Login logado={logado} aoEntrar={entrar} aoSair={sair} />} />
      </Routes>
    </div>
  )
}

export default App