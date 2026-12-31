import type { HomeCardProps } from 'auctoritas';
import { History, Pencil, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatar, paraCampo, useDados, useDia, useEnvio, type LivroProps } from './comum';
import { Formulario, useCampos } from './Formulario';
import { datasVencidas, dividir, hoje, lerValor, PARCELAS_MAX, saldoAtual } from './livro';

function FormValorInicial({ livro }: LivroProps) {
  const [valor, setValor] = useState('');
  const { erro, setErro, salvando, enviar } = useEnvio();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const centavos = lerValor(valor);
    if (centavos == null) return setErro('Informe um valor válido, como 1.500,00.');
    enviar(() => livro.definirValorInicial(centavos));
  };

  return (
    <form className="ext-financas-form" onSubmit={submit}>
      <div className="due-row">
        <label className="field">
          <span>Valor inicial (R$)</span>
          <input inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
        </label>
        <button className="btn primary" disabled={salvando}>
          Começar
        </button>
      </div>
      {erro && <p className="error" role="alert">{erro}</p>}
    </form>
  );
}

/** Mostra o valor inicial; ao tocar, vira um campo. Enter salva; Esc ou sair do campo cancela. */
function ValorInicial({ livro, centavos }: LivroProps & { centavos: number }) {
  const [texto, setTexto] = useState<string | null>(null);
  const { erro, setErro, salvando, enviar } = useEnvio();

  if (texto == null)
    return (
      <button
        className="ext-financas-inicial muted"
        aria-label={`Alterar valor inicial, ${formatar(centavos)}`}
        onClick={() => {
          setErro(null);
          setTexto(paraCampo(centavos));
        }}
      >
        Inicial: {formatar(centavos)} <Pencil size={12} aria-hidden="true" />
      </button>
    );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (salvando) return;
    const novo = lerValor(texto);
    if (novo == null) return setErro('Informe um valor válido, como 1.500,00.');
    enviar(async () => {
      await livro.definirValorInicial(novo);
      setTexto(null);
    });
  };

  return (
    <form className="field" onSubmit={submit}>
      <input
        autoFocus
        inputMode="decimal"
        enterKeyHint="done"
        aria-label="Valor inicial (R$)"
        value={texto}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setTexto(null)}
        onBlur={() => !salvando && setTexto(null)}
      />
      {erro ? (
        <small className="error" role="alert">{erro}</small>
      ) : (
        <small className="muted">Enter para salvar</small>
      )}
    </form>
  );
}

/** Ex.: '4x de R$ 25,00' ou, com sobra, '1ª de R$ 33,34 + 2x de R$ 33,33'. */
function resumoParcelas(centavos: number, parcelas: number): string {
  const [primeira, demais] = dividir(centavos, parcelas);
  return primeira === demais
    ? `${parcelas}x de ${formatar(demais)}`
    : `1ª de ${formatar(primeira)} + ${parcelas - 1}x de ${formatar(demais)}`;
}

/** Limite para uma data digitada errada não lançar centenas de meses de uma vez. */
const MESES_PASSADOS_MAX = 60;

function resumoMensal(data: string, vencidas: number): string {
  const dia = Number((data || hoje()).slice(8));
  const quando = `Todo dia ${dia}${dia > 28 ? ' ou no último dia do mês' : ''}, até você parar.`;
  if (vencidas === 0) return quando;
  return `${quando} ${vencidas === 1 ? 'Lança 1 mês agora.' : `Lança ${vencidas} meses agora, desde a data informada.`}`;
}

function FormTransacao({ livro, onFechar }: LivroProps & { onFechar(): void }) {
  const campos = useCampos();
  const { data, centavos } = campos;
  const [repeticao, setRepeticao] = useState('1'); // 'mensal' ou o número de parcelas
  const mensal = repeticao === 'mensal';
  const parcelas = mensal ? 1 : Number(repeticao);
  const vencidas = mensal ? datasVencidas({ inicio: data || hoje(), lancadas: 0 }, hoje()).length : 0;

  return (
    <Formulario
      rotulo="Nova transação"
      campos={campos}
      rotuloValor={parcelas > 1 ? 'Valor total (R$)' : undefined}
      rotuloData={mensal ? 'Começa em (opcional)' : parcelas > 1 ? 'Primeira parcela em (opcional)' : undefined}
      textoSalvar="Salvar transação"
      validar={(nova) => {
        if (nova.centavos < parcelas) return 'Cada parcela precisa ter pelo menos R$ 0,01.';
        if (mensal && vencidas > MESES_PASSADOS_MAX) return 'Escolha uma data dos últimos 5 anos.';
        return null;
      }}
      salvar={(nova) => (mensal ? livro.registrarMensal(nova) : livro.registrar(nova, parcelas))}
      onFechar={onFechar}
    >
      <label className="field">
        <span>Repetição</span>
        <select value={repeticao} onChange={(e) => setRepeticao(e.target.value)}>
          <option value="1">Uma vez</option>
          <option value="mensal">Todo mês</option>
          <optgroup label="Parcelar">
            {Array.from({ length: PARCELAS_MAX - 1 }, (_, i) => i + 2).map((n) => (
              <option key={n} value={n}>
                Em {n}x
              </option>
            ))}
          </optgroup>
        </select>
        {mensal && <small className="muted">{resumoMensal(data, vencidas)}</small>}
        {parcelas > 1 && (
          <small className="muted">
            {centavos != null && centavos >= parcelas && `${resumoParcelas(centavos, parcelas)}. `}
            Uma por mês{!data && ', a partir de hoje'}.
          </small>
        )}
      </label>
    </Formulario>
  );
}

export function CardFinancas({ livro, openPanel, panelOpen }: LivroProps & HomeCardProps) {
  const dados = useDados(livro);
  const dia = useDia(livro);
  const [formAberto, setFormAberto] = useState(false);

  if (dados.valorInicial == null) return <FormValorInicial livro={livro} />;

  const saldo = saldoAtual(dados, dia);
  return (
    <>
      <div className="ext-financas-resumo">
        <div className="ext-financas-saldo">
          <strong className={saldo < 0 ? 'ext-financas-negativo' : ''} aria-label={`Valor atual: ${formatar(saldo)}`}>
            {formatar(saldo)}
          </strong>
          <ValorInicial livro={livro} centavos={dados.valorInicial} />
        </div>
        <button
          className={`icon-btn${panelOpen ? ' on' : ''}`}
          title="Histórico de transações"
          aria-label="Histórico de transações"
          onClick={openPanel}
        >
          <History size={20} />
        </button>
        {!formAberto && (
          <button className="btn primary" aria-label="Nova transação" onClick={() => setFormAberto(true)}>
            <Plus size={18} aria-hidden="true" /> Nova
          </button>
        )}
      </div>
      {formAberto && <FormTransacao livro={livro} onFechar={() => setFormAberto(false)} />}
    </>
  );
}
