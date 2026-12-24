import { lerToken } from './auth'

// Endereço base da API
export const API_URL = 'http://localhost:3000'

export async function buscar<T>(caminho: string): Promise<T> {
  // Record<string, string> = objeto onde chave e valor são textos
  const headers: Record<string, string> = {}
  const token = lerToken()

  // Se existir token, adicione no objeto headers a chave Authorization
  // no formato: `Bearer ${token}`
  if (token) headers['Authorization'] = `Bearer ${token}`

  // Passa os headers junto do pedido (se não houver token, vai vazio mesmo)
  const resposta = await fetch(`${API_URL}${caminho}`, { headers })

  if (!resposta.ok) {
    throw new Error(`HTTP ${resposta.status}`)
  }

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