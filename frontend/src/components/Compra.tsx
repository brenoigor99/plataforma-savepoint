import { useState } from 'react'
import { Link } from 'react-router'
import { enviar } from '../api'
import { lerToken } from '../auth'

type CompraProps = { tipo: 'jogo' | 'dlc'; id: number }

export function Compra({ tipo, id }: CompraProps) {
  const [metodo, setMetodo] = useState('PIX') // forma de pagamento
  const [enviando, setEnviando] = useState(false) // evita clique duplo
  const [sucesso, setSucesso] = useState(false)
  const [erro, setErro] = useState('')

  async function comprar() {
    setErro('')
    setEnviando(true)
    try {
      if (tipo === 'jogo') {
        await enviar('/compras', { jogoId: id, metodoPagamento: metodo })
      } else {
        await enviar('/compras/dlc', { dlcId: id, metodoPagamento: metodo })
      }
      setSucesso(true)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.')
    } finally {
      setEnviando(false)
    }
  }

  // sem login, mostra um convite no lugar do botão
  if (!lerToken()) {
    return <p className="mt-4"><Link to="/login" className="text-brasa">Entre</Link> para comprar.</p>
  }

  if (sucesso) {
    return <p className="mt-4 text-brasa">Compra confirmada!</p>
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Forma de pagamento"
          value={metodo}
          onChange={(e) => setMetodo(e.target.value)}
          className="rounded bg-painel px-3 py-2 text-sm"
        >
          <option>PIX</option>
          <option>Cartão de Crédito</option>
        </select>
        <button onClick={comprar} disabled={enviando} className="botao">
          {enviando ? 'Comprando...' : 'Comprar'}
        </button>
      </div>
      {erro && <p className="mt-2 text-red-400">{erro}</p>}
    </div>
  )
}