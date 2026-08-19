export type Endereco = {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  estado: string
  ddd: string
  ibge?: string
  gia?: string
  siafi?: string
  erro?: boolean
}

export type ErroBusca =
  | { tipo: 'validacao'; mensagem: string }
  | { tipo: 'nao_encontrado'; mensagem: string }
  | { tipo: 'rede'; mensagem: string }
  | { tipo: 'desconhecido'; mensagem: string }
