import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { detalheParcela, formatar, formatarData, nomeDa, useDados, useDia, useEnvio, type LivroProps } from './comum';
import { ehFutura, parcelasDaCompra, porData, proximaData, saldoAtual, type Recorrencia, type Transacao } from './livro';

interface DialogoProps {
  titulo: string;
  children: ReactNode;
  acoes: { texto: string; executar(): Promise<void> }[];
  onFechar(): void;
}

function Dialogo({ titulo, children, acoes, onFechar }: DialogoProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { erro, salvando, enviar } = useEnvio();

  // showModal prende o foco no diálogo e fecha com Esc.
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="ext-financas-dialogo"
      aria-labelledby="ext-financas-dialogo-titulo"
      onClose={onFechar}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div>
        <h3 id="ext-financas-dialogo-titulo">{titulo}</h3>
        {children}
        {erro && <p className="error" role="alert">{erro}</p>}
        <div className="ext-financas-dialogo-acoes">
          <button className="btn ghost" onClick={() => ref.current?.close()}>
            Cancelar
          </button>
          {acoes.map(({ texto, executar }) => (
            <button
              key={texto}
              className="btn danger-solid"
              disabled={salvando}
              onClick={() =>
                enviar(async () => {
                  await executar();
                  onFechar();
                })
              }
            >
              {texto}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}

function Valor({ tipo, centavos }: Pick<Transacao, 'tipo' | 'centavos'>) {
  return (
    <strong className={tipo === 'entrada' ? 'ext-financas-positivo' : 'ext-financas-negativo'}>
      {tipo === 'entrada' ? '+' : '−'} {formatar(centavos)}
    </strong>
  );
}

/** O que se repete todo mês, com a próxima data e a opção de parar. */
function Recorrencias({ livro, recorrencias }: LivroProps & { recorrencias: Recorrencia[] }) {
  const porProxima = [...recorrencias].sort((a, b) => proximaData(a).localeCompare(proximaData(b)));
  const [parando, setParando] = useState<Recorrencia | null>(null);

  return (
    <>
      <h3 className="ext-financas-titulo">Todo mês</h3>
      <ul className="ext-financas-lista" aria-label="Repetições mensais">
        {porProxima.map((r) => (
          <li key={r.id}>
            <span className="ext-financas-info">
              <span>{nomeDa(r)}</span>
              <small className="muted">Próxima: {formatarData(proximaData(r))}</small>
            </span>
            <Valor {...r} />
            <button
              className="icon-btn"
              aria-label={`Parar de repetir ${nomeDa(r)}, ${formatar(r.centavos)}`}
              onClick={() => setParando(r)}
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
      {parando && (
        <Dialogo
          key={parando.id}
          titulo="Parar de repetir?"
          onFechar={() => setParando(null)}
          acoes={[{ texto: 'Parar', executar: () => livro.excluirRecorrencia(parando.id) }]}
        >
          <p>
            {nomeDa(parando)}, {formatar(parando.centavos)} por mês
          </p>
          <p className="muted tiny">As transações já lançadas continuam no histórico.</p>
        </Dialogo>
      )}
    </>
  );
}

export function Historico({ livro }: LivroProps) {
  const dados = useDados(livro);
  const dia = useDia(livro);
  const { transacoes, recorrencias = [] } = dados;
  const [excluindo, setExcluindo] = useState<Transacao | null>(null);
  const parcelas = excluindo ? parcelasDaCompra(transacoes, excluindo).length : 0;

  return (
    <>
      <p className="muted">Valor atual: {formatar(saldoAtual(dados, dia))}</p>
      {recorrencias.length > 0 && (
        <>
          <Recorrencias livro={livro} recorrencias={recorrencias} />
          <h3 className="ext-financas-titulo">Transações</h3>
        </>
      )}
      {transacoes.length === 0 && <p className="muted tiny">Nenhuma transação ainda.</p>}
      <ul className="ext-financas-lista" aria-label="Histórico de transações">
        {porData(transacoes).map((t) => (
          <li key={t.id}>
            <span className="ext-financas-info">
              <span>{nomeDa(t)}</span>
              {t.parcela && <small className="muted">{detalheParcela(t)}</small>}
              {t.data && (
                <small className="muted">
                  {formatarData(t.data)}
                  {t.mensal && ' · Todo mês'}
                  {ehFutura(t, dia) && ' · Futura, ainda não conta'}
                </small>
              )}
            </span>
            <Valor {...t} />
            <button
              className="icon-btn"
              aria-label={`Excluir ${nomeDa(t)}${t.parcela ? `, parcela ${t.parcela.numero} de ${t.parcela.de}` : ''}, ${formatar(t.centavos)}`}
              onClick={() => setExcluindo(t)}
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
      {excluindo && (
        <Dialogo
          key={excluindo.id}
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
        </Dialogo>
      )}
    </>
  );
}
