export type Noticia = {
  id: number
  titulo: string
  descricao: string
}

export type NoticiaInput = {
  titulo: string
  descricao: string
}

export type FiltrosNoticias = {
  titulo?: string
  descricao?: string
}

export type PaginaNoticias = {
  content: Noticia[]
  total: number
  totalPages: number
  limit: number
  page: number
  first: boolean
  last: boolean
}

export type ErroNoticia =
  | { tipo: 'validacao'; mensagem: string }
  | { tipo: 'nao_encontrado'; mensagem: string }
  | { tipo: 'rede'; mensagem: string }
  | { tipo: 'desconhecido'; mensagem: string }
