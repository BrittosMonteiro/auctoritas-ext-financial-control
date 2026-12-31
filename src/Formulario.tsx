import { useState, type FormEvent, type ReactNode } from 'react';
import { paraCampo, useEnvio } from './comum';
import { DESCRICAO_MAX, lerValor, type NovaTransacao, type TipoTransacao } from './livro';

/** Campos comuns a criar e editar transações e repetições. */
export function useCampos(inicial?: NovaTransacao) {
  const [tipo, setTipo] = useState<TipoTransacao>(inicial?.tipo ?? 'entrada');
  const [valor, setValor] = useState(inicial ? paraCampo(inicial.centavos) : '');
  const [data, setData] = useState(inicial?.data ?? '');
  const [descricao, setDescricao] = useState(inicial?.descricao ?? '');
  return { tipo, setTipo, valor, setValor, data, setData, descricao, setDescricao, centavos: lerValor(valor) };
}

interface FormularioProps {
  rotulo: string;
  campos: ReturnType<typeof useCampos>;
  rotuloValor?: string;
  rotuloData?: string;
  textoSalvar: string;
  /** Aparece entre a data e a descrição. */
  children?: ReactNode;
  /** Mensagem de erro, ou null se estiver tudo certo. O valor já foi conferido. */
  validar?(transacao: NovaTransacao): string | null;
  salvar(transacao: NovaTransacao): Promise<void>;
  onFechar(): void;
}

export function Formulario({ rotulo, campos: c, rotuloValor = 'Valor (R$)', rotuloData = 'Data (opcional)', textoSalvar, children, validar, salvar, onFechar }: FormularioProps) {
  const { erro, setErro, salvando, enviar } = useEnvio();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!c.centavos) return setErro('Informe um valor maior que zero, como 25,90.');
    const transacao = { tipo: c.tipo, centavos: c.centavos, data: c.data || null, descricao: c.descricao.trim() || null };
    const problema = validar?.(transacao);
    if (problema) return setErro(problema);
    enviar(async () => {
      await salvar(transacao);
      onFechar();
    });
  };

  return (
    <form className="ext-financas-form" aria-label={rotulo} onSubmit={submit}>
      <div className="segmented" role="radiogroup" aria-label="Tipo de transação">
        {(['entrada', 'saida'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={c.tipo === t}
            className={c.tipo === t ? 'active' : ''}
            onClick={() => c.setTipo(t)}
          >
            {t === 'entrada' ? 'Adicionar' : 'Remover'}
          </button>
        ))}
      </div>
      <div className="due-row">
        <label className="field">
          <span>{rotuloValor}</span>
          <input inputMode="decimal" placeholder="0,00" value={c.valor} onChange={(e) => c.setValor(e.target.value)} />
        </label>
        <label className="field">
          <span>{rotuloData}</span>
          <input type="date" value={c.data} onChange={(e) => c.setData(e.target.value)} />
        </label>
      </div>
      {children}
      <label className="field">
        <span>Descrição (opcional)</span>
        <input maxLength={DESCRICAO_MAX} value={c.descricao} onChange={(e) => c.setDescricao(e.target.value)} />
      </label>
      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="ext-actions">
        <button className="btn primary" disabled={salvando}>
          {textoSalvar}
        </button>
        <button type="button" className="btn ghost" onClick={onFechar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
