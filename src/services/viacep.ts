import axios, { isAxiosError } from 'axios'
import type { Endereco, ErroBusca } from '../types/endereco'

const api = axios.create({
  baseURL: 'https://viacep.com.br/ws',
  timeout: 10_000,
})

export function formatarCep(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 8)
  if (digitos.length <= 5) return digitos
  return `${digitos.slice(0, 5)}-${digitos.slice(5)}`
}

export function limparCep(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function validarCep(cep: string): ErroBusca | null {
  if (cep.length === 0) {
    return { tipo: 'validacao', mensagem: 'Informe um CEP para buscar.' }
  }
  if (cep.length !== 8) {
    return { tipo: 'validacao', mensagem: 'O CEP deve conter exatamente 8 dígitos.' }
  }
  return null
}

export async function buscarEnderecoPorCep(
  cep: string,
): Promise<{ endereco: Endereco } | { erro: ErroBusca }> {
  const erroValidacao = validarCep(cep)
  if (erroValidacao) return { erro: erroValidacao }

  try {
    const { data } = await api.get<Endereco>(`/${cep}/json/`)

    if (data.erro) {
      return {
        erro: {
          tipo: 'nao_encontrado',
          mensagem: 'CEP não encontrado. Verifique os dígitos e tente novamente.',
        },
      }
    }

    return { endereco: data }
  } catch (error) {
    if (isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        return {
          erro: {
            tipo: 'rede',
            mensagem: 'A consulta demorou demais. Verifique sua conexão e tente novamente.',
          },
        }
      }
      if (!error.response) {
        return {
          erro: {
            tipo: 'rede',
            mensagem: 'Sem conexão com a internet. Tente novamente em instantes.',
          },
        }
      }
    }

    return {
      erro: {
        tipo: 'desconhecido',
        mensagem: 'Não foi possível consultar o CEP. Tente novamente.',
      },
    }
  }
}
