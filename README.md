# projetoestudos-frontend

App **React + TypeScript + Vite** com:

- **Busca de CEP** — ViaCEP, axios, loading, erros e CSS manual responsivo
- **Notícias** — CRUD que consome a API do repositório irmão

Repositório da API: [projetoestudos-backend](https://github.com/jpbatist4/projetoestudos-backend)

Os dois projetos são repositórios **separados**. O navegador chama a API em `http://localhost:3001` (CORS).

```
Navegador
  ├─ Busca de CEP  →  https://viacep.com.br
  └─ Notícias      →  http://localhost:3001/api/noticias  (projetoestudos-backend)
```

## Início rápido (os dois repositórios)

Em **dois terminais**:

**1. API** (precisa estar no ar para a tela de Notícias)

```bash
cd projetoestudos-backend
copy .env.example .env
docker compose up --build
```

**2. Frontend**

```bash
cd projetoestudos-frontend
copy .env.example .env
npm install
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173).

| Tela         | Porta | Depende de                          |
| ------------ | ----- | ----------------------------------- |
| Busca de CEP | 5173  | Internet (ViaCEP)                   |
| Notícias     | 5173  | Backend em `http://localhost:3001`  |

## Requisitos

- Node.js 20+ (recomendado 22)
- npm 9+
- Docker (opcional, para build de produção do SPA)
- O repositório **backend** rodando na porta `3001` para o CRUD

## Configuração

```bash
git clone https://github.com/jpbatist4/projetoestudos-frontend.git
cd projetoestudos-frontend
npm install
copy .env.example .env
```

| Variável        | Padrão                   | Uso                                              |
| --------------- | ------------------------ | ------------------------------------------------ |
| `VITE_API_URL`  | `http://localhost:3001`  | Origem da API REST (sem barra no final)          |

O axios monta as rotas em `{VITE_API_URL}/api/noticias`.

> Variáveis `VITE_*` entram no bundle no **build**. No Docker, o Compose passa `VITE_API_URL=http://localhost:3001` (URL que o **navegador** usa, não o hostname interno do container).

## Executar localmente

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API esperada: [http://localhost:3001/health](http://localhost:3001/health)

Se a API estiver desligada, a busca de CEP continua funcionando. A tela de Notícias mostra erro de conexão.

## Executar com Docker

Com a API já publicada em `localhost:3001`:

```bash
docker compose up --build
```

Acesse [http://localhost:8080](http://localhost:8080).

A imagem é **multi-stage**: `deps` → `builder` (Vite) → `nginx` servindo o SPA.

## Testes (BDD — busca de CEP)

```bash
npm test
```

Cenários em `features/busca-cep.feature`:

| Cenário                           | Comportamento                          |
| --------------------------------- | -------------------------------------- |
| Consultar endereço com CEP válido | Exibe logradouro e cidade              |
| Informar CEP vazio                | Erro de campo obrigatório              |
| Informar CEP incompleto           | Erro de formato (8 dígitos)            |
| Consultar CEP inexistente         | Erro de CEP não encontrado             |

A ViaCEP é mockada (`vi.mock('axios')`). Não precisa de internet nem do backend.

```bash
npm run lint
npm run format:check
npm run build
```

## Estrutura de pastas (justificativa)

```
projetoestudos-frontend/
├── features/                 # Gherkin (BDD) da busca de CEP
├── public/                   # Arquivos estáticos
├── src/
│   ├── components/           # UI (formulários + CSS próprio)
│   ├── services/             # Axios: ViaCEP e API de notícias
│   ├── types/                # Contratos TypeScript
│   ├── __tests__/            # Specs que implementam as features
│   ├── App.tsx               # Navegação entre telas
│   └── main.tsx              # Entry point
├── nginx.conf                # SPA fallback no container
├── Dockerfile                # Multi-stage Node → nginx
└── docker-compose.yml        # Sobe só o frontend
```

- **`components/`** — tela e CSS juntos. A prova pede CSS manual; o estilo não fica misturado com a API.
- **`services/`** — única camada que conhece axios e URLs. Trocar o backend não exige reescrever os formulários.
- **`types/`** — o frontend tipa o JSON da API (`PaginaNoticias` com `total`, `page`, `limit`).
- **`features/`** — comportamento em português, separado da implementação Vitest.

## Padrões de código (ESLint / Prettier)

- **ESLint** — JavaScript recomendado, TypeScript, React Hooks e React Refresh.
- **Prettier** — aspas simples, sem ponto-e-vírgula, vírgula final, `printWidth` 100.
- **`eslint-config-prettier`** — desliga regras de formatação do ESLint para não brigar com o Prettier.

## GitFlow

Ver [docs/GITFLOW.md](docs/GITFLOW.md). Branches: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`.
