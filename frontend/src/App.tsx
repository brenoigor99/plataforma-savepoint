// Link: um link que troca de página sem recarregar o navegador
// Routes: o "mapa" de endereços; Route: uma linha do mapa
import { Link, Route, Routes } from 'react-router'
import { Catalogo } from './pages/Catalogo'
import { JogoDetalhe } from './pages/JogoDetalhe'
import { Login } from './pages/Login'

// O App é o "esqueleto" do site: o que aparece em TODAS as páginas
function App() {
  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      {/* Cabeçalho: fica fixo, não importa a página */}
      <header className="mb-6">
        <Link to="/" className="text-3xl font-bold">
          SavePoint
        </Link>
        <p className="mt-2 text-slate-300">Sua plataforma de jogos.</p>
        <nav className="mt-3">
          <Link to="/login" className="text-sm text-emerald-400">
            Entrar
          </Link>
        </nav>
      </header>

      {/* Só UMA destas rotas aparece por vez, conforme o endereço */}
      <Routes>
        {/* endereço "/" → mostra a tela do catálogo */}
        <Route path="/" element={<Catalogo />} />
        {/* endereço "/jogos/qualquer-coisa" → mostra o detalhe; ":id" é a parte variável */}
        <Route path="/jogos/:id" element={<JogoDetalhe />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  )
}

// export default: é o que o main.tsx importa com "import App from ..."
export default App