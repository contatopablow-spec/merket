# App de Cobranca Local

Aplicativo desktop local em Python para controlar clientes, emprestimos, pagamentos, alertas e cobrancas.

## O que o MVP cobre

- Cadastro de clientes com telefone, documento, endereco, contato alternativo, observacoes, score e limite sugerido.
- Anexo local de foto ou documento, copiado para `app/uploads/`.
- Controle de emprestimos com taxa de juros diaria, semanal, mensal ou fixa.
- Simulacao do total a pagar antes de salvar o emprestimo.
- Registro de pagamentos com saldo restante e multa automatica de 2% para contratos vencidos.
- Dashboard financeiro com total emprestado, a receber, recebido, juros acumulados, clientes ativos e inadimplentes.
- Alertas de vencimento hoje, amanha, atrasados e calendario de cobrancas.
- Ferramentas de cobranca: mensagem automatica, atalho para WhatsApp, comprovante de divida e exportacao de devedores em CSV.
- Marcacao manual de emprestimos renegociados.

## Como executar

```powershell
python -m app.main
```

O banco `cobranca.db` sera criado automaticamente na raiz do projeto.

## Como rodar os testes

```powershell
python -m unittest discover -s tests -v
```

## Regras atuais do MVP

- Juros `fixo`: aplica a taxa uma vez.
- Juros `diario`: aplica a taxa por dia entre emprestimo e vencimento.
- Juros `semanal`: aplica a taxa por semana arredondando para cima.
- Juros `mensal`: aplica a taxa por blocos de 30 dias arredondando para cima.
- Multa por atraso: 2% sobre o saldo base em aberto.
