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

// Envia dados para a API (POST) e devolve a resposta já convertida.
// "corpo" é o que vai no corpo do pedido (ex.: { email, senha }).
// unknown = "qualquer coisa": o JSON.stringify aceita qualquer valor.
export async function enviar<T>(caminho: string, corpo: unknown): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: 'POST', // por padrão o fetch faz GET; aqui queremos enviar dados
      headers: { 'Content-Type': 'application/json' }, // avisa que o corpo é JSON
      body: JSON.stringify(corpo), // converte o objeto em texto JSON
    })
  } catch {
    // o fetch só falha de vez quando não consegue nem falar com o servidor
    throw new Error('Não foi possível conectar ao servidor.')
  }

  const dados = await resposta.json()
  if (!resposta.ok) {
    // as mensagens da nossa API já são amigáveis (ex.: "E-mail ou senha incorretos")
    throw new Error(dados.message ?? 'Erro inesperado.')
  }
  return dados
}