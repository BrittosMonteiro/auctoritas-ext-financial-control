import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { formatar, nomeDoMes } from './comum';
import { mesDe, resumoDoMes, somarMeses, type Transacao } from './livro';

/** Entradas, saídas e resultado de um mês, do primeiro com transações até o atual. */
export function ResumoDoMes({ transacoes, dia }: { transacoes: Transacao[]; dia: string }) {
  const [escolhido, setEscolhido] = useState<string | null>(null); // null = mês atual, mesmo quando ele vira
  const atual = mesDe(dia);
  const primeiro = transacoes.reduce((menor, t) => (t.data && mesDe(t.data) < menor ? mesDe(t.data) : menor), atual);
  // Se a transação mais antiga for excluída, o mês escolhido pode deixar de existir.
  const mes = escolhido && escolhido >= primeiro && escolhido < atual ? escolhido : atual;
  const { entradas, saidas } = resumoDoMes(transacoes, mes, dia);
  const resultado = entradas - saidas;
  const mudar = (meses: number) => setEscolhido(mesDe(somarMeses(`${mes}-01`, meses)));

  return (
    <section className="ext-financas-mes" aria-label="Resumo do mês">
      <div className="ext-financas-mes-topo">
        <button className="icon-btn" aria-label="Mês anterior" disabled={mes <= primeiro} onClick={() => mudar(-1)}>
          <ChevronLeft size={20} />
        </button>
        <h3 aria-live="polite">{nomeDoMes(mes)}</h3>
        <button className="icon-btn" aria-label="Próximo mês" disabled={mes >= atual} onClick={() => mudar(1)}>
          <ChevronRight size={20} />
        </button>
      </div>
      <dl>
        <div>
          <dt>Entradas</dt>
          <dd className="ext-financas-positivo">{formatar(entradas)}</dd>
        </div>
        <div>
          <dt>Saídas</dt>
          <dd className="ext-financas-negativo">{formatar(saidas)}</dd>
        </div>
        <div>
          <dt>Resultado</dt>
          <dd className={resultado < 0 ? 'ext-financas-negativo' : ''}>{formatar(resultado)}</dd>
        </div>
      </dl>
    </section>
  );
}
