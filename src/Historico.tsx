import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { detalheParcela, formatar, formatarData, nomeDa, nomeDoMes, useDados, useDia, type LivroProps } from './comum';
import { Dialogo, DialogoConfirmar } from './Dialogo';
import { Formulario, useCampos } from './Formulario';
import { agruparHistorico, parcelasDaCompra, proximaData, saldoAtual, type Recorrencia, type Transacao } from './livro';
import { ResumoDoMes } from './ResumoDoMes';

interface LinhaProps {
  item: Pick<Transacao, 'tipo' | 'centavos' | 'descricao'>;
  detalhes: (string | null | undefined | false)[];
  /** Diferencia linhas iguais para leitores de tela. */
  complemento?: string;
  verboExcluir: string;
  onEditar(): void;
  onExcluir(): void;
}

/** Tocar na linha edita; a lixeira exclui. */
function Linha({ item, detalhes, complemento = '', verboExcluir, onEditar, onExcluir }: LinhaProps) {
  const nome = `${nomeDa(item)}${complemento}, ${formatar(item.centavos)}`;
  return (
    <li>
      <button className="ext-financas-linha" aria-label={`Editar ${nome}`} onClick={onEditar}>
        <span className="ext-financas-info">
          <span>
            {nomeDa(item)} <Pencil className="muted" size={12} aria-hidden="true" />
          </span>
          {detalhes.map((texto) => texto && <small key={texto} className="muted">{texto}</small>)}
        </span>
        <strong className={item.tipo === 'entrada' ? 'ext-financas-positivo' : 'ext-financas-negativo'}>
          {item.tipo === 'entrada' ? '+' : '−'} {formatar(item.centavos)}
        </strong>
      </button>
      <button className="icon-btn" aria-label={`${verboExcluir} ${nome}`} onClick={onExcluir}>
        <Trash2 size={18} />
      </button>
    </li>
  );
}

function EditarRecorrencia({ livro, recorrencia: r, dia, onFechar }: LivroProps & { recorrencia: Recorrencia; dia: string; onFechar(): void }) {
  const [proxima] = useState(() => proximaData(r));
  const campos = useCampos({ ...r, data: proxima });
  return (
    <Formulario
      rotulo="Editar repetição"
      campos={campos}
      rotuloData="Próxima data"
      textoSalvar="Salvar"
      validar={({ data }) => (data && data < dia ? 'A próxima data não pode estar no passado.' : null)}
      // Sem mudança na data, mantém o dia original: 31 continua 31 depois de fevereiro.
      salvar={(nova) => livro.editarRecorrencia(r.id, { ...nova, data: nova.data === proxima ? null : nova.data }, dia)}
      onFechar={onFechar}
    >
      <p className="muted tiny">Vale a partir da próxima data. O que já foi lançado não muda.</p>
    </Formulario>
  );
}

function EditarTransacao({ livro, transacao: t, parcelas, onFechar }: LivroProps & { transacao: Transacao; parcelas: number; onFechar(): void }) {
  const campos = useCampos(t);
  return (
    <Formulario
      rotulo="Editar transação"
      campos={campos}
      rotuloData={t.data ? 'Data' : undefined}
      textoSalvar="Salvar"
      salvar={(nova) => livro.editar(t.id, nova)}
      onFechar={onFechar}
    >
      {t.parcela && (
        <p className="muted tiny">
          {detalheParcela(t)}. Valor e data mudam só nesta parcela
          {parcelas > 1 && '; tipo e descrição, em todas'}.
        </p>
      )}
      {t.mensal && <p className="muted tiny">Muda só este mês. Para os próximos, edite em "Todo mês".</p>}
    </Formulario>
  );
}

/** O que se repete todo mês, com a próxima data. */
function Recorrencias({ livro, recorrencias, dia }: LivroProps & { recorrencias: Recorrencia[]; dia: string }) {
  const porProxima = [...recorrencias].sort((a, b) => proximaData(a).localeCompare(proximaData(b)));
  const [editando, setEditando] = useState<Recorrencia | null>(null);
  const [parando, setParando] = useState<Recorrencia | null>(null);

  return (
    <section>
      <h3 className="ext-financas-titulo">Todo mês</h3>
      <ul className="ext-financas-lista">
        {porProxima.map((r) => (
          <Linha
            key={r.id}
            item={r}
            detalhes={[`Próxima: ${formatarData(proximaData(r))}`]}
            complemento=" todo mês"
            verboExcluir="Parar de repetir"
            onEditar={() => setEditando(r)}
            onExcluir={() => setParando(r)}
          />
        ))}
      </ul>
      {editando && (
        <Dialogo key={editando.id} titulo="Editar repetição" onFechar={() => setEditando(null)}>
          {(fechar) => <EditarRecorrencia livro={livro} recorrencia={editando} dia={dia} onFechar={fechar} />}
        </Dialogo>
      )}
      {parando && (
        <DialogoConfirmar
          key={parando.id}
          titulo="Parar de repetir?"
          onFechar={() => setParando(null)}
          acoes={[{ texto: 'Parar', executar: () => livro.excluirRecorrencia(parando.id) }]}
        >
          <p>
            {nomeDa(parando)}, {formatar(parando.centavos)} por mês
          </p>
          <p className="muted tiny">As transações já lançadas continuam no histórico.</p>
        </DialogoConfirmar>
      )}
    </section>
  );
}

export function Historico({ livro }: LivroProps) {
  const dados = useDados(livro);
  const dia = useDia(livro);
  const { transacoes, recorrencias = [] } = dados;
  const { futuras, meses, semData } = agruparHistorico(transacoes, dia);
  const [editando, setEditando] = useState<Transacao | null>(null);
  const [excluindo, setExcluindo] = useState<Transacao | null>(null);
  const alvo = excluindo ?? editando;
  const parcelas = alvo ? parcelasDaCompra(transacoes, alvo).length : 0;

  const lista = (itens: Transacao[]) => (
    <ul className="ext-financas-lista">
      {itens.map((t) => (
        <Linha
          key={t.id}
          item={t}
          detalhes={[detalheParcela(t), t.data && `${formatarData(t.data)}${t.mensal ? ' · Todo mês' : ''}`]}
          complemento={t.parcela && `, parcela ${t.parcela.numero} de ${t.parcela.de}`}
          verboExcluir="Excluir"
          onEditar={() => setEditando(t)}
          onExcluir={() => setExcluindo(t)}
        />
      ))}
    </ul>
  );

  return (
    <>
      <p className="muted">Valor atual: {formatar(saldoAtual(dados, dia))}</p>
      <ResumoDoMes transacoes={transacoes} dia={dia} />
      {recorrencias.length > 0 && <Recorrencias livro={livro} recorrencias={recorrencias} dia={dia} />}
      {transacoes.length === 0 && <p className="muted tiny">Nenhuma transação ainda.</p>}
      {futuras.length > 0 && (
        <details className="ext-financas-futuras">
          <summary>
            Futuras ({futuras.length}) <small className="muted">ainda não contam no valor atual</small>
          </summary>
          {lista(futuras)}
        </details>
      )}
      {meses.map(({ mes, itens }) => (
        <section key={mes}>
          <h3 className="ext-financas-titulo">{nomeDoMes(mes)}</h3>
          {lista(itens)}
        </section>
      ))}
      {semData.length > 0 && (
        <section>
          <h3 className="ext-financas-titulo">Sem data</h3>
          {lista(semData)}
        </section>
      )}
      {editando && (
        <Dialogo key={`editar-${editando.id}`} titulo="Editar transação" onFechar={() => setEditando(null)}>
          {(fechar) => <EditarTransacao livro={livro} transacao={editando} parcelas={parcelas} onFechar={fechar} />}
        </Dialogo>
      )}
      {excluindo && (
        <DialogoConfirmar
          key={`excluir-${excluindo.id}`}
          titulo="Excluir transação?"
          onFechar={() => setExcluindo(null)}
          acoes={[
            { texto: parcelas > 1 ? 'Só esta parcela' : 'Excluir', executar: () => livro.excluir(excluindo.id) },
            ...(parcelas > 1
              ? [{ texto: `Todas as ${parcelas} parcelas`, executar: () => livro.excluirCompra(excluindo.id) }]
              : []),
          ]}
        >
          <p>
            {nomeDa(excluindo)}, {formatar(excluindo.centavos)}
            {excluindo.data && `, ${formatarData(excluindo.data)}`}
          </p>
          {excluindo.parcela && <p className="muted tiny">{detalheParcela(excluindo)}</p>}
          {excluindo.mensal && <p className="muted tiny">Exclui só este mês. A repetição continua.</p>}
          <p className="muted tiny">O valor atual será recalculado. Não é possível desfazer.</p>
        </DialogoConfirmar>
      )}
    </>
  );
}
