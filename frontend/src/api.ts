// Endereço base da API
export const API_URL = 'http://localhost:3000'

// Busca um caminho da API (ex.: '/jogos/2/dlcs') e devolve o JSON já convertido.
// <T> é um "tipo de enfeite": quem chama diz qual é o formato esperado do resultado.
// Ex.: buscar<Dlc[]>('/jogos/2/dlcs') promete devolver uma lista de Dlc.
export async function buscar<T>(caminho: string): Promise<T> {
  // junta o endereço base com o caminho e faz o pedido
  const resposta = await fetch(`${API_URL}${caminho}`)

  // ok é falso para 400, 404, 500... nesses casos, lançamos um erro
  if (!resposta.ok) {
    // guardamos o código no texto do erro, ex.: "HTTP 404", para a tela decidir a mensagem
    throw new Error(`HTTP ${resposta.status}`)
  }

  // converte o texto JSON da resposta em objeto/lista
  return resposta.json()
}