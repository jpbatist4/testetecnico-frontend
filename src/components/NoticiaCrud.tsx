import { useEffect, useState, type FormEvent } from 'react'
import { atualizarNoticia, criarNoticia, excluirNoticia, listarNoticias } from '../services/noticia'
import type { ErroNoticia, FiltrosNoticias, Noticia, PaginaNoticias } from '../types/noticia'
import './NoticiaCrud.css'

const TAMANHO_PAGINA = 5

type ModoFormulario = 'criar' | 'editar' | null

const FORMULARIO_VAZIO = { titulo: '', descricao: '' }

export function NoticiaCrud() {
  const [pagina, setPagina] = useState<PaginaNoticias | null>(null)
  const [paginaAtual, setPaginaAtual] = useState(0)
  const [filtros, setFiltros] = useState({ titulo: '', descricao: '' })
  const [filtrosAplicados, setFiltrosAplicados] = useState<FiltrosNoticias>({})
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<ErroNoticia | null>(null)
  const [modo, setModo] = useState<ModoFormulario>(null)
  const [noticiaEditando, setNoticiaEditando] = useState<Noticia | null>(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO)

  function aplicarResultado(resultado: Awaited<ReturnType<typeof listarNoticias>>) {
    if ('erro' in resultado) {
      setErro(resultado.erro)
      setPagina(null)
      return
    }

    setPagina(resultado.pagina)
    setPaginaAtual(resultado.pagina.page)
  }

  async function recarregarLista(numeroPagina: number) {
    setCarregando(true)
    setErro(null)

    const resultado = await listarNoticias(numeroPagina, TAMANHO_PAGINA, filtrosAplicados)
    aplicarResultado(resultado)
    setCarregando(false)
  }

  useEffect(() => {
    let cancelado = false

    setCarregando(true)
    listarNoticias(paginaAtual, TAMANHO_PAGINA, filtrosAplicados).then((resultado) => {
      if (cancelado) return
      aplicarResultado(resultado)
      setCarregando(false)
    })

    return () => {
      cancelado = true
    }
  }, [paginaAtual, filtrosAplicados])

  function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPaginaAtual(0)
    setFiltrosAplicados({
      titulo: filtros.titulo.trim() || undefined,
      descricao: filtros.descricao.trim() || undefined,
    })
  }

  function limparFiltros() {
    setFiltros({ titulo: '', descricao: '' })
    setPaginaAtual(0)
    setFiltrosAplicados({})
  }

  function abrirCriacao() {
    setModo('criar')
    setNoticiaEditando(null)
    setFormulario(FORMULARIO_VAZIO)
    setErro(null)
  }

  function abrirEdicao(noticia: Noticia) {
    setModo('editar')
    setNoticiaEditando(noticia)
    setFormulario({ titulo: noticia.titulo, descricao: noticia.descricao })
    setErro(null)
  }

  function fecharFormulario() {
    setModo(null)
    setNoticiaEditando(null)
    setFormulario(FORMULARIO_VAZIO)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvando(true)
    setErro(null)

    const resultado =
      modo === 'editar' && noticiaEditando
        ? await atualizarNoticia(noticiaEditando.id, formulario)
        : await criarNoticia(formulario)

    if ('erro' in resultado) {
      setErro(resultado.erro)
    } else {
      fecharFormulario()
      await recarregarLista(paginaAtual)
    }

    setSalvando(false)
  }

  async function handleExcluir(noticia: Noticia) {
    const confirmado = window.confirm(`Deseja excluir a notícia "${noticia.titulo}"?`)
    if (!confirmado) return

    setErro(null)
    const resultado = await excluirNoticia(noticia.id)

    if ('erro' in resultado) {
      setErro(resultado.erro)
      return
    }

    if (pagina && pagina.content.length === 1 && paginaAtual > 0) {
      setCarregando(true)
      setErro(null)
      setPaginaAtual((atual) => atual - 1)
    } else {
      await recarregarLista(paginaAtual)
    }
  }

  function irParaPagina(numero: number) {
    if (!pagina) return
    if (numero < 0 || numero >= pagina.totalPages) return
    setCarregando(true)
    setErro(null)
    setPaginaAtual(numero)
  }

  return (
    <div className="noticia-crud">
      <header className="noticia-crud__header">
        <span className="noticia-crud__icone" aria-hidden="true">
          📰
        </span>
        <h1>Notícias</h1>
        <p className="noticia-crud__subtitulo">
          CRUD integrado à API em <code>VITE_API_URL/api/noticias</code>
        </p>
      </header>

      <div className="noticia-crud__toolbar">
        <button
          type="button"
          className="noticia-crud__botao noticia-crud__botao--primario"
          onClick={abrirCriacao}
          disabled={carregando || salvando}
        >
          + Nova notícia
        </button>

        {pagina && (
          <span className="noticia-crud__contador">
            {pagina.total} {pagina.total === 1 ? 'registro' : 'registros'}
          </span>
        )}
      </div>

      <form className="noticia-crud__filtros" onSubmit={aplicarFiltros}>
        <div className="noticia-crud__campo">
          <label htmlFor="filtro-titulo">Filtrar por título</label>
          <input
            id="filtro-titulo"
            type="search"
            value={filtros.titulo}
            placeholder="Ex.: React"
            onChange={(event) => setFiltros((atual) => ({ ...atual, titulo: event.target.value }))}
          />
        </div>
        <div className="noticia-crud__campo">
          <label htmlFor="filtro-descricao">Filtrar por descrição</label>
          <input
            id="filtro-descricao"
            type="search"
            value={filtros.descricao}
            placeholder="Ex.: paginação"
            onChange={(event) =>
              setFiltros((atual) => ({ ...atual, descricao: event.target.value }))
            }
          />
        </div>
        <div className="noticia-crud__acoes-form">
          <button type="submit" className="noticia-crud__botao noticia-crud__botao--secundario">
            Filtrar
          </button>
          <button
            type="button"
            className="noticia-crud__botao noticia-crud__botao--secundario"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>
        </div>
      </form>

      {erro && (
        <div className={`noticia-crud__alerta noticia-crud__alerta--${erro.tipo}`} role="alert">
          {erro.mensagem}
        </div>
      )}

      {modo && (
        <form className="noticia-crud__formulario" onSubmit={handleSubmit} aria-busy={salvando}>
          <h2>{modo === 'criar' ? 'Nova notícia' : 'Editar notícia'}</h2>

          <div className="noticia-crud__campo">
            <label htmlFor="noticia-titulo">Título</label>
            <input
              id="noticia-titulo"
              type="text"
              value={formulario.titulo}
              disabled={salvando}
              maxLength={200}
              placeholder="Digite o título"
              onChange={(event) =>
                setFormulario((atual) => ({ ...atual, titulo: event.target.value }))
              }
            />
          </div>

          <div className="noticia-crud__campo">
            <label htmlFor="noticia-descricao">Descrição</label>
            <textarea
              id="noticia-descricao"
              value={formulario.descricao}
              disabled={salvando}
              rows={4}
              maxLength={2000}
              placeholder="Digite a descrição"
              onChange={(event) =>
                setFormulario((atual) => ({ ...atual, descricao: event.target.value }))
              }
            />
          </div>

          <div className="noticia-crud__acoes-form">
            <button
              type="submit"
              className="noticia-crud__botao noticia-crud__botao--primario"
              disabled={salvando}
            >
              {salvando ? 'Salvando...' : modo === 'criar' ? 'Criar' : 'Salvar'}
            </button>
            <button
              type="button"
              className="noticia-crud__botao noticia-crud__botao--secundario"
              onClick={fecharFormulario}
              disabled={salvando}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <section className="noticia-crud__lista" aria-busy={carregando}>
        {carregando && (
          <div className="noticia-crud__loading">
            <div className="noticia-crud__skeleton" />
            <div className="noticia-crud__skeleton" />
            <div className="noticia-crud__skeleton noticia-crud__skeleton--curto" />
          </div>
        )}

        {!carregando && pagina && pagina.content.length === 0 && (
          <p className="noticia-crud__vazio">Nenhuma notícia cadastrada.</p>
        )}

        {!carregando &&
          pagina?.content.map((noticia) => (
            <article key={noticia.id} className="noticia-crud__card">
              <div className="noticia-crud__card-conteudo">
                <h3>{noticia.titulo}</h3>
                <p>{noticia.descricao}</p>
              </div>
              <div className="noticia-crud__card-acoes">
                <button
                  type="button"
                  className="noticia-crud__botao noticia-crud__botao--secundario"
                  onClick={() => abrirEdicao(noticia)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="noticia-crud__botao noticia-crud__botao--perigo"
                  onClick={() => void handleExcluir(noticia)}
                >
                  Excluir
                </button>
              </div>
            </article>
          ))}
      </section>

      {pagina && pagina.totalPages > 1 && (
        <nav className="noticia-crud__paginacao" aria-label="Paginação de notícias">
          <button
            type="button"
            className="noticia-crud__botao noticia-crud__botao--secundario"
            onClick={() => irParaPagina(paginaAtual - 1)}
            disabled={pagina.first || carregando}
          >
            Anterior
          </button>

          <span className="noticia-crud__pagina-info">
            Página {pagina.page + 1} de {pagina.totalPages}
          </span>

          <button
            type="button"
            className="noticia-crud__botao noticia-crud__botao--secundario"
            onClick={() => irParaPagina(paginaAtual + 1)}
            disabled={pagina.last || carregando}
          >
            Próxima
          </button>
        </nav>
      )}
    </div>
  )
}
