import { formatarPreco, fundoCapa } from '../JogoVisual'

type JogoLinhaProps = {
  id: number
  titulo: string
  desenvolvedora: string
  descricao: string | null
  generos: string[]
  preco: string
}

export function JogoLinha({ id, titulo, desenvolvedora, descricao, generos, preco }: JogoLinhaProps) {
  return (
    // coluna no celular, linha em telas maiores
    <article className="flex flex-col overflow-hidden rounded-lg border border-borda bg-painel hover:border-brasa sm:flex-row">
      {/* capa */}
      <div className="aspect-video shrink-0 sm:w-64" style={{ background: fundoCapa(id) }} />

      {/* informações */}
      <div className="flex-1 p-4">
        <h2 className="font-titulo text-xl font-bold">{titulo}</h2>
        <p className="text-xs text-suave">{desenvolvedora}</p>
        {/* corta em 2 linhas */}
        <p className="mt-2 line-clamp-2 text-sm text-suave">{descricao}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {/* TODO: um <li> para cada gênero, com cara de etiqueta */}
          { generos.map(genero => (
            <li key={genero} className="rounded bg-noite px-2 py-1 text-xs">
              {genero}
            </li>))}
        </ul>
      </div>

      {/* preço */}
      <p className="self-end p-4 font-semibold text-brasa sm:self-center">{formatarPreco(preco)}</p>
    </article>
  )
}