import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, vi } from 'vitest'
import { CepSearchForm } from '../components/CepSearchForm'
import type { Endereco } from '../types/endereco'

const { mockGet } = vi.hoisted(() => ({
  mockGet: vi.fn(),
}))

vi.mock('axios', async (importOriginal) => {
  const actual = await importOriginal<typeof import('axios')>()
  return {
    ...actual,
    default: {
      ...actual.default,
      create: vi.fn(() => ({
        get: mockGet,
      })),
    },
  }
})

const enderecoValido: Endereco = {
  cep: '01001-000',
  logradouro: 'Praça da Sé',
  complemento: 'lado ímpar',
  bairro: 'Sé',
  localidade: 'São Paulo',
  uf: 'SP',
  estado: 'São Paulo',
  ddd: '11',
}

let user: ReturnType<typeof userEvent.setup>

const feature = await loadFeature('features/busca-cep.feature', { language: 'pt' })

describeFeature(feature, ({ Background, Scenario, defineSteps, BeforeEachScenario }) => {
  BeforeEachScenario(() => {
    user = userEvent.setup()
    mockGet.mockReset()
  })

  defineSteps(({ Given, When, Then, And }) => {
    Given('que estou na tela de busca de CEP', () => {
      cleanup()
      render(<CepSearchForm />)
    })

    When('informo o CEP {string}', async (_ctx, cep: string) => {
      if (cep === '01001-000') {
        mockGet.mockResolvedValueOnce({ data: enderecoValido })
      } else if (cep === '99999-999') {
        mockGet.mockResolvedValueOnce({ data: { erro: true } })
      }

      const input = screen.getByLabelText('CEP')
      await user.clear(input)
      if (cep.length > 0) {
        await user.type(input, cep)
      }
    })

    When('clico em buscar endereço', async () => {
      await user.click(screen.getByRole('button', { name: 'Buscar endereço' }))
    })

    And('clico em buscar endereço', async () => {
      await user.click(screen.getByRole('button', { name: 'Buscar endereço' }))
    })

    Then('vejo o endereço encontrado', async () => {
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'Endereço encontrado' })).toBeInTheDocument()
      })
    })

    Then('o logradouro exibido é {string}', (_ctx, logradouro: string) => {
      expect(screen.getByText(logradouro)).toBeInTheDocument()
    })

    And('o logradouro exibido é {string}', (_ctx, logradouro: string) => {
      expect(screen.getByText(logradouro)).toBeInTheDocument()
    })

    Then('a cidade exibida é {string}', (_ctx, cidade: string) => {
      expect(screen.getByText(cidade)).toBeInTheDocument()
    })

    And('a cidade exibida é {string}', (_ctx, cidade: string) => {
      expect(screen.getByText(cidade)).toBeInTheDocument()
    })

    Then('vejo a mensagem de erro {string}', async (_ctx, mensagem: string) => {
      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(mensagem)
      })
    })
  })

  Background(() => {})

  Scenario('Consultar endereço com CEP válido', () => {})

  Scenario('Informar CEP vazio', () => {})

  Scenario('Informar CEP incompleto', () => {})

  Scenario('Consultar CEP inexistente', () => {})
})
