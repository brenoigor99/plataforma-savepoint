type JogoCardProps = {
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string
}

export function JogoCard({ titulo, desenvolvedora, preco, classificacao }: JogoCardProps) {
  return (
    <article className="rounded-lg bg-slate-800 p-4">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="text-sm text-slate-400">{desenvolvedora}</p>
      <p className="mt-2 font-bold text-emerald-400">R$ {preco}</p>
      <p className="mt-1 text-xs text-slate-500">Classificação: {classificacao}</p>
    </article>
  )
}