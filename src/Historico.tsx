import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { detalheParcela, formatar, formatarData, nomeDa, useDados, useEnvio, type LivroProps } from './comum';
import { saldoAtual, type Transacao } from './livro';

interface DialogoExcluirProps {
  transacao: Transacao;
  onExcluir(): Promise<void>;
  onFechar(): void;
}

function DialogoExcluir({ transacao, onExcluir, onFechar }: DialogoExcluirProps) {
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
        <h3 id="ext-financas-dialogo-titulo">Excluir transação?</h3>
        <p>
          {nomeDa(transacao)}, {formatar(transacao.centavos)}
          {transacao.data && `, ${formatarData(transacao.data)}`}
        </p>
        {transacao.parcela && (
          <p className="muted tiny">{detalheParcela(transacao)}. As outras parcelas continuam no histórico.</p>
        )}
        <p className="muted tiny">O valor atual será recalculado. Não é possível desfazer.</p>
        {erro && <p className="error" role="alert">{erro}</p>}
        <div className="ext-financas-dialogo-acoes">
          <button className="btn ghost" onClick={() => ref.current?.close()}>
            Cancelar
          </button>
          <button className="btn danger-solid" disabled={salvando} onClick={() => enviar(onExcluir)}>
            Excluir
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function Historico({ livro }: LivroProps) {
  const dados = useDados(livro);
  const { transacoes } = dados;
  const [excluindo, setExcluindo] = useState<Transacao | null>(null);

  if (transacoes.length === 0) return <p className="muted tiny">Nenhuma transação ainda.</p>;

  return (
    <>
      <p className="muted">Valor atual: {formatar(saldoAtual(dados))}</p>
      <ul className="ext-financas-lista" aria-label="Histórico de transações">
        {[...transacoes].reverse().map((t) => (
          <li key={t.id}>
            <span className="ext-financas-info">
              <span>{nomeDa(t)}</span>
              {t.parcela && <small className="muted">{detalheParcela(t)}</small>}
              {t.data && <small className="muted">{formatarData(t.data)}</small>}
            </span>
            <strong className={t.tipo === 'entrada' ? 'ext-financas-positivo' : 'ext-financas-negativo'}>
              {t.tipo === 'entrada' ? '+' : '−'} {formatar(t.centavos)}
            </strong>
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
        <DialogoExcluir
          key={excluindo.id}
          transacao={excluindo}
          onFechar={() => setExcluindo(null)}
          onExcluir={async () => {
            await livro.excluir(excluindo.id);
            setExcluindo(null);
          }}
        />
      )}
    </>
  );
}
