# language: pt
Funcionalidade: Busca de endereço por CEP
  Como usuário do sistema
  Quero consultar um endereço informando o CEP
  Para preencher dados de localização automaticamente

  Contexto:
    Dado que estou na tela de busca de CEP

  Cenário: Consultar endereço com CEP válido
    Quando informo o CEP "01001-000"
    E clico em buscar endereço
    Então vejo o endereço encontrado
    E o logradouro exibido é "Praça da Sé"
    E a cidade exibida é "São Paulo"

  Cenário: Informar CEP vazio
    Quando clico em buscar endereço
    Então vejo a mensagem de erro "Informe um CEP para buscar."

  Cenário: Informar CEP incompleto
    Quando informo o CEP "12345"
    E clico em buscar endereço
    Então vejo a mensagem de erro "O CEP deve conter exatamente 8 dígitos."

  Cenário: Consultar CEP inexistente
    Quando informo o CEP "99999-999"
    E clico em buscar endereço
    Então vejo a mensagem de erro "CEP não encontrado. Verifique os dígitos e tente novamente."
