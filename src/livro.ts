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
}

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

  registrar(transacao: Omit<Transacao, 'id'>): Promise<void> {
    return this.alterar((d) => {
      const id = Math.max(0, ...d.transacoes.map((t) => t.id)) + 1;
      return { ...d, transacoes: [...d.transacoes, { ...transacao, id }] };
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
