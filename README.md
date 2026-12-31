# Controle financeiro — extensão do Auctoritas

Card na tela principal com o **valor atual**, formulário para registrar
**entradas e saídas** e **histórico** de transações.

## Instalar

No app Auctoritas **0.5.0 ou mais novo**: **Configurações → Extensões → Catálogo
oficial → Ver → Controle financeiro → Instalar**. O app confere o SHA-256 dos
arquivos antes de instalar.

## O que faz

- Defina um **valor inicial**. Para mudar depois, toque nele e aperte Enter: as
  transações continuam e o valor atual é recalculado.
- **Nova**: adicione ou remova um valor, com data e descrição opcionais. Sem
  data, vale a de hoje.
- **Parcelas**: divida o valor em até 24 vezes. Cria uma transação por parcela,
  uma por mês, a partir da data informada ou de hoje.
- **Todo mês**: para salário, aluguel e outros valores fixos. A cada mês, quando a
  data chega, a transação é criada sozinha, até você parar a repetição no
  histórico.
- **Datas futuras**: a transação aparece no histórico, mas só muda o valor atual
  quando a data chega.
- **Resumo do mês**: entradas, saídas e resultado, com setas para ver os meses
  anteriores.
- **Histórico**: agrupado por mês, do mais recente para o mais antigo, com as
  transações futuras numa seção recolhida. Abre ao lado da lista em telas largas
  e em tela cheia nas estreitas.
- **Editar**: toque numa transação ou repetição. Numa repetição, a mudança vale da
  próxima data em diante.
- **Excluir**: com confirmação. Nas parceladas, dá para excluir só uma parcela ou
  todas.
- Os dados ficam só no aparelho, por usuário. Moeda: real (R$).

## Desenvolvimento

Requer Node 24+.

### Sem o app (playground)

```bash
npm install
npm run playground   # abre em http://localhost:5175
```

Roda só a extensão, numa página que imita a tela principal. As mudanças aparecem
ao salvar, e os dados ficam separados dos do app. Serve para desenvolver; antes
de publicar, teste também dentro do app.

### Dentro do app

```bash
npm test
npm run dev   # mostra a URL do manifest.json para instalar no app
```

No app: **Configurações → Extensões → Desenvolvedor**, cole a URL mostrada,
toque em **Instalar da URL** e, a cada mudança, em **Recarregar**.

### Estrutura

| Caminho | Conteúdo |
|---|---|
| `extension.json` | manifesto (id, nome, versão, apiVersion) |
| `src/livro.ts` | dados, cálculo do valor atual e leitura de valores digitados |
| `src/CardFinancas.tsx`, `src/Historico.tsx` | card da tela principal e painel do histórico |
| `src/Formulario.tsx`, `src/Dialogo.tsx`, `src/ResumoDoMes.tsx` | campos de criar e editar, diálogos e resumo do mês |
| `test/` | testes com `sdk/testing.ts` (sem precisar do app) |
| `playground/` | página para rodar a extensão sem o app. `app.css` é cópia de `src/styles/app.css` do app; copie de novo se o visual do app mudar |
| `sdk/` | cópia do SDK do app. **Não editar** |
| `dist/` | build publicado. É commitado, porque o catálogo aponta para ele |

### Publicar uma versão

1. Numa branch `feature/...` ou `fix/...`, suba a versão em `extension.json`
   e `package.json`, rode `npm run build` e commite o código e o `dist/`.
2. Abra o PR. Depois do merge, rode `npm run release-info` na `main`.
3. Abra um PR em
   [auctoritas-extensions](https://github.com/bryanbgk/auctoritas-extensions)
   com o bloco impresso.

Guia completo de extensões: `docs/EXTENSOES.md` no
[repositório do app](https://github.com/bryanbgk/auctoritas).
