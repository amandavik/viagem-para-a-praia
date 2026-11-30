# Bora pra Praia 🏖️

Site de inscrição para uma viagem à praia, feito com HTML, CSS e JavaScript puros.
Atividade proposta pelo Prof. Sérgio Novais.

## Telas
| Arquivo | Tela |
| --- | --- |
| `index.html` | Cadastro e login |
| `inicio.html` | Boas-vindas, destinos com valores e datas, roteiro, mochila e minhas inscrições |
| `inscricao.html` | Formulário de inscrição com a passagem montada em tempo real |

## Recursos
- Layout responsivo para computador, tablet e celular
- Cálculo automático: adultos, crianças (70%), adicionais, Pix com 5% de desconto ou cartão em 3x
- Contagem de dias até a próxima saída
- Lista de itens da mochila
- Consulta e cancelamento de inscrições

## Como executar
Abra o `index.html` no navegador e crie uma conta.

## Limitações
Projeto de front-end para fins escolares. Contas e inscrições ficam no `localStorage` do navegador.
A senha é guardada como hash SHA-256 simples, o que **não é autenticação segura**. Em um sistema real,
o cadastro e o login ficariam no servidor (por exemplo, com Laravel), usando bcrypt ou Argon2id,
e os valores seriam recalculados no back-end.

Destinos, preços, datas e horários são fictícios.
