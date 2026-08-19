import axios, { isAxiosError } from 'axios'
import type {
  ErroNoticia,
  FiltrosNoticias,
  Noticia,
  NoticiaInput,
  PaginaNoticias,
} from '../types/noticia'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '')

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

function extrairMensagemErro(error: unknown): ErroNoticia {
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return {
        tipo: 'rede',
        mensagem: 'A requisição demorou demais. Verifique sua conexão e tente novamente.',
      }
    }

    if (!error.response) {
      return {
        tipo: 'rede',
        mensagem: 'Sem conexão com a API. Suba o repositório backend na porta 3001.',
      }
    }

    const mensagem =
      typeof error.response.data?.mensagem === 'string' ? error.response.data.mensagem : null

    if (error.response.status === 404) {
      return {
        tipo: 'nao_encontrado',
        mensagem: mensagem ?? 'Notícia não encontrada.',
      }
    }

    if (error.response.status === 400) {
      return {
        tipo: 'validacao',
        mensagem: mensagem ?? 'Dados inválidos. Verifique os campos e tente novamente.',
      }
    }
  }

  return {
    tipo: 'desconhecido',
    mensagem: 'Não foi possível concluir a operação. Tente novamente.',
  }
}

const LIMITES = {
  tituloMax: 200,
  descricaoMax: 2000,
} as const

export function validarNoticiaInput(input: NoticiaInput): ErroNoticia | null {
  if (input.titulo.trim() === '') {
    return { tipo: 'validacao', mensagem: 'O título é obrigatório.' }
  }
  if (input.titulo.trim().length > LIMITES.tituloMax) {
    return {
      tipo: 'validacao',
      mensagem: `O título deve ter no máximo ${LIMITES.tituloMax} caracteres.`,
    }
  }
  if (input.descricao.trim() === '') {
    return { tipo: 'validacao', mensagem: 'A descrição é obrigatória.' }
  }
  if (input.descricao.trim().length > LIMITES.descricaoMax) {
    return {
      tipo: 'validacao',
      mensagem: `A descrição deve ter no máximo ${LIMITES.descricaoMax} caracteres.`,
    }
  }
  return null
}

export async function listarNoticias(
  page = 0,
  limit = 5,
  filtros: FiltrosNoticias = {},
): Promise<{ pagina: PaginaNoticias } | { erro: ErroNoticia }> {
  try {
    const { data } = await api.get<PaginaNoticias>('/noticias', {
      params: { page, limit, ...filtros },
    })
    return { pagina: data }
  } catch (error) {
    return { erro: extrairMensagemErro(error) }
  }
}

export async function criarNoticia(
  input: NoticiaInput,
): Promise<{ noticia: Noticia } | { erro: ErroNoticia }> {
  const erroValidacao = validarNoticiaInput(input)
  if (erroValidacao) return { erro: erroValidacao }

  try {
    const { data } = await api.post<Noticia>('/noticias', input)
    return { noticia: data }
  } catch (error) {
    return { erro: extrairMensagemErro(error) }
  }
}

export async function atualizarNoticia(
  id: number,
  input: NoticiaInput,
): Promise<{ noticia: Noticia } | { erro: ErroNoticia }> {
  const erroValidacao = validarNoticiaInput(input)
  if (erroValidacao) return { erro: erroValidacao }

  try {
    const { data } = await api.put<Noticia>(`/noticias/${id}`, input)
    return { noticia: data }
  } catch (error) {
    return { erro: extrairMensagemErro(error) }
  }
}

export async function excluirNoticia(
  id: number,
): Promise<{ sucesso: true } | { erro: ErroNoticia }> {
  try {
    await api.delete(`/noticias/${id}`)
    return { sucesso: true }
  } catch (error) {
    return { erro: extrairMensagemErro(error) }
  }
}
