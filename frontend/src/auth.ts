// A "etiqueta" da gaveta. Fica em um só lugar para não errar a digitação
const CHAVE = 'savepoint_token'

// Exemplo pronto: guarda o token
export function salvarToken(token: string) {
  localStorage.setItem(CHAVE, token)
}

// Devolve o token guardado
export function lerToken() {
  return localStorage.getItem(CHAVE)
}

// Apaga o token (é o "sair")
export function removerToken() {
    localStorage.removeItem(CHAVE)
}