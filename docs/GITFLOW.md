# GitFlow — projetoestudos-frontend

Este repositório segue o modelo [GitFlow](https://nvie.com/posts/a-successful-git-branching-model/).

## Branches permanentes

| Branch    | Propósito                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| `main`    | Código em **produção**. Só recebe merges de `release/*` e `hotfix/*`. Cada merge representa uma versão publicada. |
| `develop` | Integração contínua. Base para novas funcionalidades. Deve estar sempre estável para builds.                      |

## Branches temporárias

| Padrão             | Origem    | Destino            | Uso                                                      |
| ------------------ | --------- | ------------------ | -------------------------------------------------------- |
| `feature/<nome>`   | `develop` | `develop`          | Nova funcionalidade ou melhoria                          |
| `release/<versão>` | `develop` | `main` + `develop` | Preparar uma release (versão, ajustes finais, changelog) |
| `hotfix/<nome>`    | `main`    | `main` + `develop` | Correção urgente em produção                             |

## Branches de referência

- `feature/exemplo`
- `release/1.0.0`
- `hotfix/exemplo`

## Fluxo de trabalho

### Nova funcionalidade

```bash
git checkout develop
git pull origin develop
git checkout -b feature/minha-funcionalidade
git push -u origin feature/minha-funcionalidade
# Pull Request: feature/minha-funcionalidade → develop
```

### Preparar release

```bash
git checkout develop
git checkout -b release/1.1.0
git push -u origin release/1.1.0
# PR: release/1.1.0 → main
# Depois merge release/1.1.0 → develop
git tag -a v1.1.0 -m "Release 1.1.0"
git push origin v1.1.0
```

### Hotfix

```bash
git checkout main
git checkout -b hotfix/corrige-busca-cep
# PR: hotfix → main e depois hotfix → develop
```

## Repositório

- **GitHub:** https://github.com/jpbatist4/projetoestudos-frontend
- **Backend:** https://github.com/jpbatist4/projetoestudos-backend
- **Branch padrão:** `main`
- **Desenvolvimento ativo:** `develop`
