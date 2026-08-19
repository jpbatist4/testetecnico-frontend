import { useRef, useState, type FormEvent } from 'react'
import { buscarEnderecoPorCep, formatarCep, limparCep } from '../services/viacep'
import type { Endereco, ErroBusca } from '../types/endereco'
import './CepSearchForm.css'

const CEP_EXEMPLO = '01001000'

export function CepSearchForm() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [cep, setCep] = useState('')
  const [endereco, setEndereco] = useState<Endereco | null>(null)
  const [erro, setErro] = useState<ErroBusca | null>(null)
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cepLimpo = limparCep(cep)

    setCarregando(true)
    setErro(null)
    setEndereco(null)

    const resultado = await buscarEnderecoPorCep(cepLimpo)

    if ('erro' in resultado) {
      setErro(resultado.erro)
      inputRef.current?.focus()
    } else {
      setEndereco(resultado.endereco)
    }

    setCarregando(false)
  }

  function handleLimpar() {
    setCep('')
    setEndereco(null)
    setErro(null)
    inputRef.current?.focus()
  }

  function usarExemplo() {
    setCep(formatarCep(CEP_EXEMPLO))
    setErro(null)
    setEndereco(null)
    inputRef.current?.focus()
  }

  return (
    <div className="cep-search">
      <header className="cep-search__header">
        <span className="cep-search__icone" aria-hidden="true">
          📍
        </span>
        <h1>Busca de CEP</h1>
        <p className="cep-search__subtitulo">
          Consulte logradouro, bairro e cidade pela API ViaCEP.
        </p>
      </header>

      <form
        className="cep-search__formulario"
        onSubmit={handleSubmit}
        aria-busy={carregando}
        noValidate
      >
        <div className="cep-search__campo">
          <label htmlFor="cep">CEP</label>
          <input
            ref={inputRef}
            id="cep"
            className={erro?.tipo === 'validacao' ? 'cep-search__input--erro' : undefined}
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={9}
            placeholder="00000-000"
            value={cep}
            disabled={carregando}
            aria-invalid={erro?.tipo === 'validacao'}
            aria-describedby={erro ? 'cep-erro' : 'cep-ajuda'}
            onChange={(event) => {
              setCep(formatarCep(event.target.value))
              if (erro) setErro(null)
            }}
          />
          <p id="cep-ajuda" className="cep-search__ajuda">
            Digite 8 números ou use o{' '}
            <button
              type="button"
              className="cep-search__link"
              onClick={usarExemplo}
              disabled={carregando}
            >
              CEP de exemplo
            </button>
            .
          </p>
        </div>

        <div className="cep-search__acoes">
          <button
            className="cep-search__botao cep-search__botao--primario"
            type="submit"
            disabled={carregando}
          >
            {carregando ? (
              <>
                <span className="cep-search__spinner" aria-hidden="true" />
                Buscando...
              </>
            ) : (
              'Buscar endereço'
            )}
          </button>

          {(cep || endereco || erro) && (
            <button
              className="cep-search__botao cep-search__botao--secundario"
              type="button"
              onClick={handleLimpar}
              disabled={carregando}
            >
              Limpar
            </button>
          )}
        </div>
      </form>

      {erro && (
        <div
          id="cep-erro"
          className={`cep-search__alerta cep-search__alerta--${erro.tipo}`}
          role="alert"
        >
          {erro.mensagem}
        </div>
      )}

      {carregando && (
        <section
          className="cep-search__resultado cep-search__resultado--loading"
          aria-hidden="true"
        >
          <div className="cep-search__skeleton cep-search__skeleton--titulo" />
          <div className="cep-search__skeleton" />
          <div className="cep-search__skeleton" />
          <div className="cep-search__skeleton cep-search__skeleton--curto" />
        </section>
      )}

      {!carregando && endereco && (
        <section className="cep-search__resultado" aria-live="polite">
          <h2>Endereço encontrado</h2>
          <dl>
            <div className="cep-search__item">
              <dt>CEP</dt>
              <dd>{endereco.cep}</dd>
            </div>
            <div className="cep-search__item">
              <dt>Logradouro</dt>
              <dd>{endereco.logradouro || '—'}</dd>
            </div>
            <div className="cep-search__item">
              <dt>Complemento</dt>
              <dd>{endereco.complemento || '—'}</dd>
            </div>
            <div className="cep-search__item">
              <dt>Bairro</dt>
              <dd>{endereco.bairro || '—'}</dd>
            </div>
            <div className="cep-search__item">
              <dt>Cidade</dt>
              <dd>{endereco.localidade}</dd>
            </div>
            <div className="cep-search__item">
              <dt>Estado</dt>
              <dd>
                {endereco.estado} ({endereco.uf})
              </dd>
            </div>
            <div className="cep-search__item">
              <dt>DDD</dt>
              <dd>{endereco.ddd}</dd>
            </div>
          </dl>
        </section>
      )}

      <p className="cep-search__rodape">
        Dados fornecidos por{' '}
        <a href="https://viacep.com.br" target="_blank" rel="noopener noreferrer">
          ViaCEP
        </a>
      </p>
    </div>
  )
}
