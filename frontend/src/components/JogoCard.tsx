import { formatarPreco, fundoCapa } from '../JogoVisual'

type JogoCardProps = {
  id: number
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string
}

export function JogoCard({ id, titulo, desenvolvedora, preco, classificacao }: JogoCardProps) {
  return (
    <article className="h-full overflow-hidden rounded-lg border border-borda bg-painel hover:border-brasa">
      {/* capa: imagem, ou degradê se ela faltar */}
      <div className="flex aspect-[3/2] items-end p-4" style={{ background: fundoCapa(id) }}>
        <h2 className="font-titulo text-2xl font-bold">{titulo}</h2>
      </div>

      {/* dados do jogo */}
      <div className="p-4">
        <p className="text-sm text-suave">{desenvolvedora}</p>
        <p className="mt-2 font-semibold text-brasa">{formatarPreco(preco)}</p>
        <p className="mt-1 text-xs text-suave">Classificação: {classificacao}</p>
      </div>
    </article>
  )
}