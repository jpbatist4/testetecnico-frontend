import { useState } from 'react'
import { CepSearchForm } from './components/CepSearchForm'
import { NoticiaCrud } from './components/NoticiaCrud'
import './App.css'

type Secao = 'cep' | 'noticias'

function App() {
  const [secao, setSecao] = useState<Secao>('cep')

  return (
    <main className="pagina">
      <nav className="app-nav" aria-label="Navegação principal">
        <button
          type="button"
          className={`app-nav__botao ${secao === 'cep' ? 'app-nav__botao--ativo' : ''}`}
          onClick={() => setSecao('cep')}
        >
          Busca de CEP
        </button>
        <button
          type="button"
          className={`app-nav__botao ${secao === 'noticias' ? 'app-nav__botao--ativo' : ''}`}
          onClick={() => setSecao('noticias')}
        >
          Notícias
        </button>
      </nav>

      {secao === 'cep' ? <CepSearchForm /> : <NoticiaCrud />}
    </main>
  )
}

export default App
