import type { ExtensionStorage } from 'auctoritas';

/**
 * Dados do controle financeiro: um valor inicial e transações que somam ou subtraem.
 * Guarda tudo no storage da extensão, na chave 'dados'. Valores em centavos
 * inteiros, para não acumular erro de arredondamento.
 */
export type TipoTransacao = 'entrada' | 'saida';

export interface Transacao {
  id: number;
  tipo: TipoTransacao;
  /** Sempre positivo, em centavos; o sinal vem de `tipo`. */
  centavos: number;
  /** 'YYYY-MM-DD' ou null, se não foi informada. */
  data: string | null;
  descricao: string | null;
  /** Só nas transações parceladas; `centavos` é o valor desta parcela. */
  parcela?: { numero: number; de: number; centavosTotal: number };
}

export type NovaTransacao = Omit<Transacao, 'id' | 'parcela'>;

export interface DadosFinancas {
  v: 1;
  /** Em centavos; null enquanto o usuário não definir. */
  valorInicial: number | null;
  /** Na ordem em que foram registradas. */
  transacoes: Transacao[];
}

export const VAZIO: DadosFinancas = { v: 1, valorInicial: null, transacoes: [] };
const CHAVE = 'dados';
export const DESCRICAO_MAX = 200;
export const PARCELAS_MAX = 24;

/**
 * Lê um valor digitado e devolve centavos, ou null se for inválido.
 * Aceita '1234', '1234,5', '1.234,56', 'R$ 10,00' e também '12.50', porque
 * alguns teclados numéricos só oferecem o ponto.
 */
export function lerValor(texto: string): number | null {
  let s = texto.replace(/^\s*R\$/i, '').trim();
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, '');
  const m = /^(\d{1,10})(?:[.,](\d{1,2}))?$/.exec(s);
  return m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : null;
}

/** Divide em centavos inteiros. A 1ª parcela recebe a sobra, para a soma dar o total. */
export function dividir(centavos: number, parcelas: number): number[] {
  const valor = Math.floor(centavos / parcelas);
  return Array.from({ length: parcelas }, (_, i) => (i === 0 ? centavos - valor * (parcelas - 1) : valor));
}

/** Soma meses a 'YYYY-MM-DD'. Se o dia não existir no mês, usa o último: 31/01 + 1 = 28/02. */
export function somarMeses(data: string, meses: number): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  const total = ano * 12 + (mes - 1) + meses;
  const novoAno = Math.floor(total / 12);
  const novoMes = (total % 12) + 1;
  const ultimoDia = new Date(novoAno, novoMes, 0).getDate();
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return `${String(novoAno).padStart(4, '0')}-${doisDigitos(novoMes)}-${doisDigitos(Math.min(dia, ultimoDia))}`;
}

/** Data de hoje no fuso do aparelho. */
function hoje(): string {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

/**
 * Uma transação por parcela, uma por mês a partir da data informada ou de hoje.
 * Sem parcelamento, a transação fica como foi informada, inclusive sem data.
 */
function parcelar(transacao: NovaTransacao, parcelas: number): Omit<Transacao, 'id'>[] {
  if (parcelas === 1) return [transacao];
  if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > PARCELAS_MAX || transacao.centavos < parcelas)
    throw new Error('Parcelamento inválido.');
  const inicio = transacao.data ?? hoje();
  return dividir(transacao.centavos, parcelas).map((centavos, i) => ({
    ...transacao,
    centavos,
    data: somarMeses(inicio, i),
    parcela: { numero: i + 1, de: parcelas, centavosTotal: transacao.centavos },
  }));
}

export function saldoAtual({ valorInicial, transacoes }: DadosFinancas): number {
  return transacoes.reduce(
    (total, t) => total + (t.tipo === 'entrada' ? t.centavos : -t.centavos),
    valorInicial ?? 0,
  );
}

/**
 * Estado compartilhado entre o card e o painel do histórico, que podem estar
 * visíveis ao mesmo tempo. As gravações entram numa fila, para uma não
 * sobrescrever a outra.
 */
export class Livro {
  private ouvintes = new Set<() => void>();
  private fila: Promise<void> = Promise.resolve();

  private constructor(
    private storage: ExtensionStorage,
    private dados: DadosFinancas,
  ) {}

  static async abrir(storage: ExtensionStorage): Promise<Livro> {
    return new Livro(storage, await storage.get(CHAVE, VAZIO));
  }

  atual = (): DadosFinancas => this.dados;

  observar = (fn: () => void): (() => void) => {
    this.ouvintes.add(fn);
    return () => this.ouvintes.delete(fn);
  };

  definirValorInicial(centavos: number): Promise<void> {
    return this.alterar((d) => ({ ...d, valorInicial: centavos }));
  }

  /** `transacao.centavos` é o valor total; com 2 parcelas ou mais, ele é dividido entre elas. */
  registrar(transacao: NovaTransacao, parcelas = 1): Promise<void> {
    return this.alterar((d) => {
      const id = Math.max(0, ...d.transacoes.map((t) => t.id)) + 1;
      const novas = parcelar(transacao, parcelas).map((t, i) => ({ ...t, id: id + i }));
      return { ...d, transacoes: [...d.transacoes, ...novas] };
    });
  }

  excluir(id: number): Promise<void> {
    return this.alterar((d) => ({ ...d, transacoes: d.transacoes.filter((t) => t.id !== id) }));
  }

  private alterar(mudar: (d: DadosFinancas) => DadosFinancas): Promise<void> {
    const gravacao = this.fila.then(async () => {
      const novo = mudar(this.dados);
      await this.storage.set(CHAVE, novo);
      this.dados = novo;
      for (const fn of this.ouvintes) fn();
    });
    this.fila = gravacao.catch(() => {}); // uma falha não trava as próximas
    return gravacao;
  }
}
