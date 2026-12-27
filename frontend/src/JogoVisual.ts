// degradê da capa, sempre igual para o mesmo id
export function degradeCapa(id: number) {
  const matiz = (id * 67) % 360
  return `linear-gradient(160deg, hsl(${matiz} 55% 38%), hsl(${matiz + 40} 60% 14%))`
}

// '199.90' -> 'R$ 199,90'
export function formatarPreco(preco: string) {
  return Number(preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// camadas, da frente para o fundo
export function fundoCapa(id: number) {
  const sombra = 'linear-gradient(to top, rgb(20 27 52 / 0.95), transparent 65%)' // deixa o título legível
  const imagem = `url(/capas/${id}.jpg) center / cover` // o Vite serve a pasta public na raiz
  return `${sombra}, ${imagem}, ${degradeCapa(id)}`
}