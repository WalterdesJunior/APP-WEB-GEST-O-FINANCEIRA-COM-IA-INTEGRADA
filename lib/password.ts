export const PASSWORD_MIN_LENGTH = 8

export const PASSWORD_HINT = `Minimo de ${PASSWORD_MIN_LENGTH} caracteres, com letras e numeros.`

/** Retorna a mensagem de erro, ou null se a senha atende a regra. */
export function validatePassword(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`
  }
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return "A senha deve ter letras e numeros."
  }
  return null
}
