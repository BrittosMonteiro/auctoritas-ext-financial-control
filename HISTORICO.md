# Histórico — extensão Controle financeiro

Solicitações, decisões e alterações desta extensão. A entrada mais recente
fica no topo. **Toda alteração ganha uma entrada aqui, no mesmo PR.**

## Pendências e ideias

- [ ] Editar transações (hoje só dá para excluir).
- [ ] Excluir todas as parcelas de uma vez (hoje é uma por uma).

---

## 1.1.0 — 2026-12-31 · Parcelamento

**Solicitação**: ao criar uma transação, poder parcelar em até 24 vezes. O valor
é dividido e cada parcela vira uma transação, mostrando o valor total e o da
parcela. Sem data, a primeira é hoje e as seguintes, um mês depois da anterior.

**Decisões**
- Vale para entradas e saídas. Sem parcelar, nada muda: a data continua opcional.
- Se a divisão não for exata, a sobra de centavos vai para a 1ª parcela:
  R$ 100,00 em 3x = 33,34 + 33,33 + 33,33.
- O mês seguinte é contado da data da 1ª parcela. Se o dia não existir no mês,
  usa o último: 31/01, 28/02, 31/03.
- Todas as parcelas entram no valor atual ao registrar, como já acontecia com
  transações de data futura.
- As parcelas são gravadas juntas, mas excluídas uma por uma.
- O campo `parcela` é opcional nos dados salvos, então os da 1.0.0 continuam
  valendo.

**Alterações**: `src/livro.ts`, `src/comum.ts`, `src/CardFinancas.tsx`,
`src/Historico.tsx`, `test/financas.test.ts`, `README.md` e `dist/`.

---

## 1.0.0 — 2026-12-30 · Primeira versão como extensão externa

**Contexto**: nasceu dentro do app, no PR #4 do repositório `auctoritas`, nunca
integrado. O usuário decidiu movê-la para este repositório e distribuí-la pelo
catálogo oficial (`auctoritas-extensions`).

**Solicitação original**
- Definir um valor inicial e depois adicionar ou remover valores, por um
  formulário com valor, tipo, data opcional e descrição opcional.
- Ver o valor atual e o histórico, e excluir transações com confirmação num
  diálogo.
- Card pequeno na tela principal; valor inicial editável ao tocar nele.
- Histórico aberto ao lado da lista, como uma tarefa, quando a tela permitir.

**Decisões**
- Usa o ponto de contribuição `homeCard` com `panel`: **requer o app 0.5.0**. Em
  versões anteriores, a ativação falha com um aviso para atualizar.
- O id continua `financas`, o mesmo da versão interna, para manter os dados de
  quem já testou.
- Ligada ao instalar: na versão interna era desligada por padrão, mas instalar
  já é a escolha do usuário.
- Valores em **centavos inteiros**, para não acumular erro de arredondamento.
  Moeda fixa: real (R$).
- O valor atual é calculado do valor inicial e das transações, e pode ficar
  negativo. Mudar o valor inicial mantém as transações.
- O histórico segue a ordem de registro, da mais recente para a mais antiga,
  porque a data é opcional.
- Card e histórico podem estar visíveis juntos, então compartilham o estado na
  classe `Livro`, que também enfileira as gravações.

**Arquivos**: `src/` (index, livro, comum, CardFinancas, Historico,
financas.css), `test/financas.test.ts`, `extension.json`, `dist/`.
