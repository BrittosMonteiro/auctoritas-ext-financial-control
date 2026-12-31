# Histórico — extensão Controle financeiro

Solicitações, decisões e alterações desta extensão. A entrada mais recente
fica no topo. **Toda alteração ganha uma entrada aqui, no mesmo PR.**

## Pendências e ideias

- [ ] Valor previsto para uma data, contando parcelas e repetições futuras.
- [ ] Categorias, com total por categoria no resumo do mês.
- [ ] Exportar os dados (CSV ou JSON), se o app permitir salvar arquivos.
- [ ] Desfazer uma exclusão.
- [ ] Trocar "Adicionar" e "Remover" por "Entrada" e "Saída" no formulário.
- [ ] Pesquisar por descrição.

---

## 1.2.0 — 2026-12-31 · Edição, resumo do mês e histórico por mês

**Solicitação**: fazer as sugestões anotadas para a 1.2.0: editar transações e
repetições, ver o resumo do mês e agrupar o histórico por mês.

**Decisões**
- Tocar numa linha do histórico abre a edição num diálogo. Tocar fora dele não
  fecha, para não perder o que foi digitado.
- Numa parcela, valor e data mudam só nela, e o total da compra acompanha. Tipo e
  descrição mudam em todas.
- Editar uma repetição vale da próxima data em diante; o que já foi lançado não
  muda. A nova data não pode estar no passado, para não lançar meses repetidos.
- Editar uma transação mensal muda só aquele mês.
- O resumo conta só o que já entrou no valor atual, e vai do primeiro mês com
  transações até o atual. Transações sem data ficam de fora.
- As futuras ficam numa seção recolhida, no topo do histórico.
- O formato dos dados salvos não mudou.

**Alterações**: `src/Formulario.tsx`, `src/Dialogo.tsx` e `src/ResumoDoMes.tsx`
(novos), `src/livro.ts`, `src/comum.ts`, `src/CardFinancas.tsx`,
`src/Historico.tsx`, `src/financas.css`, `test/financas.test.ts`, `README.md` e
`dist/`.

---

## 1.1.0 — 2026-12-31 · Parcelamento e repetição mensal

**Solicitação**: ao criar uma transação, poder parcelar em até 24 vezes. O valor
é dividido e cada parcela vira uma transação, mostrando o valor total e o da
parcela. Sem data, a primeira é hoje e as seguintes, um mês depois da anterior.
Depois: transações com data futura só mudam o valor atual quando a data chega, e
dá para excluir todas as parcelas de uma vez.
Por fim: valores que se repetem todo mês, como um salário, somados ou subtraídos
quando a data chega. E o histórico em ordem de data.

**Decisões**
- Vale para entradas e saídas.
- Se a divisão não for exata, a sobra de centavos vai para a 1ª parcela:
  R$ 100,00 em 3x = 33,34 + 33,33 + 33,33.
- O mês seguinte é contado da data da 1ª parcela. Se o dia não existir no mês,
  usa o último: 31/01, 28/02, 31/03.
- O histórico segue a data, da mais recente para a mais antiga, e não mais a ordem
  de registro. No mesmo dia, a última registrada vem primeiro. As repetições
  mensais seguem a próxima data, da mais próxima para a mais distante.
- Transação sem data passa a ser salva com a data de hoje, para ter lugar na
  ordem. As salvas sem data na 1.0.0 continuam assim e ficam no fim.
- Datas futuras não contam no valor atual até o dia chegar, com ou sem parcelas.
  Isso muda também as transações futuras registradas na 1.0.0. No histórico,
  elas aparecem como "Futura, ainda não conta".
- Ao excluir uma parcela, o diálogo oferece "Só esta parcela" ou todas as que
  restam da compra, inclusive as de datas passadas.
- As parcelas de uma compra são reconhecidas pelos ids seguidos, sem campo novo.
- "Todo mês" cria uma recorrência, sem data para acabar. Quando a data chega, ela
  vira uma transação comum. O lançamento acontece com o app aberto; ao abrir
  depois de um tempo, lança os meses que faltaram, cada um na sua data.
- Uma data inicial no passado lança os meses já vencidos (o formulário avisa
  quantos), com limite de 5 anos.
- Excluir uma transação mensal afeta só aquele mês. Parar a repetição, no topo do
  histórico, mantém o que já foi lançado.
- Parcelar e repetir ficam no mesmo campo, "Repetição", porque um exclui o outro.
- Os campos `parcela`, `mensal` e `recorrencias` são opcionais nos dados
  salvos, então os da 1.0.0 continuam valendo.

**Alterações**: `src/livro.ts`, `src/comum.ts`, `src/CardFinancas.tsx`,
`src/Historico.tsx`, `src/financas.css`, `test/financas.test.ts`, `README.md` e
`dist/`.

---

## Desenvolvimento — 2026-12-31 · Playground para rodar sem o app

**Solicitação**: rodar a extensão separada do app, para criar funções novas antes
de levá-las para ele.

**Decisões**
- `npm run playground` abre uma página que imita a tela principal, com o card e o
  painel, usando o `sdk/testing.ts` no lugar do app.
- Os dados ficam no `localStorage` da página, separados dos do app.
- `playground/app.css` é uma cópia do CSS do app, para funcionar sem o outro
  repositório.
- Nada disso vai para o `dist/`, então a versão da extensão não muda.

**Alterações**: `playground/`, `package.json`, `tsconfig.json`, `README.md` e
`CLAUDE.md`.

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
