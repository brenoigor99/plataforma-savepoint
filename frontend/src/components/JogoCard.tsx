type JogoCardProps = {
  id: number
  titulo: string
  desenvolvedora: string
  preco: string
  classificacao: string
}

export function JogoCard({ id, titulo, desenvolvedora, preco, classificacao }: JogoCardProps) {
  // tom da capa, de 0 a 359
  const matiz = (id * 67) % 360

  return (
    <article className="h-full overflow-hidden rounded-lg border border-borda bg-painel hover:border-brasa">
      {/* capa em degradê */}
      <div
        className="flex aspect-[3/2] items-end p-4"
        style={{ background: `linear-gradient(160deg, hsl(${matiz} 55% 38%), hsl(${matiz + 40} 60% 14%))` }}
      >
        <h2 className="font-titulo text-2xl font-bold">{titulo}</h2>
      </div>

      {/* dados do jogo */}
      <div className="p-4">
        <p className="text-sm text-suave">{desenvolvedora}</p>
        <p className="mt-2 font-semibold text-brasa"> {Number(preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
        <p className="mt-1 text-xs text-suave">Classificação: {classificacao}</p>
      </div>
    </article>
  )
}