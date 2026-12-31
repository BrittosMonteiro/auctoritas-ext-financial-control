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
  /** 'YYYY-MM-DD'. Só é null em transações salvas sem data antes da 1.1.0. */
  data: string | null;
  descricao: string | null;
  /** Só nas transações parceladas; `centavos` é o valor desta parcela. */
  parcela?: { numero: number; de: number; centavosTotal: number };
  /** Lançada por uma recorrência mensal. */
  mensal?: true;
}

export type NovaTransacao = Omit<Transacao, 'id' | 'parcela' | 'mensal'>;

/** Valor que se repete todo mês, sem data para acabar, como um salário. */
export interface Recorrencia {
  id: number;
  tipo: TipoTransacao;
  centavos: number;
  /** Data do primeiro lançamento; define também o dia dos próximos. */
  inicio: string;
  descricao: string | null;
  /** Quantos meses já viraram transação. */
  lancadas: number;
}

export interface DadosFinancas {
  v: 1;
  /** Em centavos; null enquanto o usuário não definir. */
  valorInicial: number | null;
  /** Na ordem em que foram registradas. */
  transacoes: Transacao[];
  /** Ausente nos dados salvos antes da 1.1.0. */
  recorrencias?: Recorrencia[];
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
export function hoje(): string {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

/**
 * Uma transação por parcela, uma por mês a partir da data informada ou de hoje.
 */
function parcelar(transacao: NovaTransacao, parcelas: number): Omit<Transacao, 'id'>[] {
  if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > PARCELAS_MAX || transacao.centavos < parcelas)
    throw new Error('Parcelamento inválido.');
  const inicio = transacao.data ?? hoje();
  if (parcelas === 1) return [{ ...transacao, data: inicio }];
  return dividir(transacao.centavos, parcelas).map((centavos, i) => ({
    ...transacao,
    centavos,
    data: somarMeses(inicio, i),
    parcela: { numero: i + 1, de: parcelas, centavosTotal: transacao.centavos },
  }));
}

export const proximaData = (r: Pick<Recorrencia, 'inicio' | 'lancadas'>) => somarMeses(r.inicio, r.lancadas);

/** Datas que já chegaram e ainda não viraram transação. */
export function datasVencidas(r: Pick<Recorrencia, 'inicio' | 'lancadas'>, dia: string): string[] {
  const datas: string[] = [];
  for (let n = r.lancadas; somarMeses(r.inicio, n) <= dia; n++) datas.push(somarMeses(r.inicio, n));
  return datas;
}

const proximoId = (itens: { id: number }[]) => Math.max(0, ...itens.map((i) => i.id)) + 1;

/** Cria as transações das datas que já chegaram, inclusive as de meses em que o app não foi aberto. */
function lancarVencidas(d: DadosFinancas, dia: string): DadosFinancas {
  const novas = (d.recorrencias ?? []).flatMap((r) =>
    datasVencidas(r, dia).map((data) => ({
      tipo: r.tipo,
      centavos: r.centavos,
      data,
      descricao: r.descricao,
      mensal: true as const,
    })),
  );
  if (novas.length === 0) return d;
  novas.sort((a, b) => a.data.localeCompare(b.data));
  const id = proximoId(d.transacoes);
  return {
    ...d,
    transacoes: [...d.transacoes, ...novas.map((t, i) => ({ ...t, id: id + i }))],
    recorrencias: d.recorrencias?.map((r) => ({ ...r, lancadas: r.lancadas + datasVencidas(r, dia).length })),
  };
}

/** Transações com data futura só contam no valor atual quando a data chega. */
export const ehFutura = (t: Transacao, dia: string) => t.data != null && t.data > dia;

/** Da data mais recente para a mais antiga; no mesmo dia, a última registrada primeiro. Sem data, no fim. */
export const porData = (transacoes: Transacao[]): Transacao[] =>
  [...transacoes].sort((a, b) => (b.data ?? '').localeCompare(a.data ?? '') || b.id - a.id);

/** 'YYYY-MM-DD' → 'YYYY-MM'. */
export const mesDe = (data: string) => data.slice(0, 7);

/** Total do mês ('YYYY-MM'), só com o que já conta no valor atual. */
export function resumoDoMes(transacoes: Transacao[], mes: string, dia: string): { entradas: number; saidas: number } {
  const doMes = transacoes.filter((t) => t.data && mesDe(t.data) === mes && !ehFutura(t, dia));
  const somar = (tipo: TipoTransacao) => doMes.reduce((total, t) => total + (t.tipo === tipo ? t.centavos : 0), 0);
  return { entradas: somar('entrada'), saidas: somar('saida') };
}

/** Separa as futuras e agrupa o resto por mês, tudo na ordem de `porData`. */
export function agruparHistorico(transacoes: Transacao[], dia: string) {
  const futuras: Transacao[] = [];
  const semData: Transacao[] = [];
  const meses: { mes: string; itens: Transacao[] }[] = [];
  for (const t of porData(transacoes)) {
    if (!t.data) semData.push(t);
    else if (ehFutura(t, dia)) futuras.push(t);
    else if (meses.at(-1)?.mes === mesDe(t.data)) meses.at(-1)!.itens.push(t);
    else meses.push({ mes: mesDe(t.data), itens: [t] });
  }
  return { futuras, meses, semData };
}

/** Valor na data `dia` ('YYYY-MM-DD'). Transações sem data sempre contam. */
export function saldoAtual({ valorInicial, transacoes }: DadosFinancas, dia: string): number {
  return transacoes.filter((t) => !ehFutura(t, dia)).reduce(
    (total, t) => total + (t.tipo === 'entrada' ? t.centavos : -t.centavos),
    valorInicial ?? 0,
  );
}

/**
 * Parcelas da mesma compra que ainda existem, incluindo a própria transação.
 * As parcelas são gravadas juntas, com ids seguidos, então `id - numero` é igual
 * em todas elas e diferente em cada compra.
 */
export function parcelasDaCompra(transacoes: Transacao[], t: Transacao): Transacao[] {
  const { parcela, id } = t;
  if (!parcela) return [t];
  return transacoes.filter((x) => x.parcela && x.id - x.parcela.numero === id - parcela.numero);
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
      const id = proximoId(d.transacoes);
      const novas = parcelar(transacao, parcelas).map((t, i) => ({ ...t, id: id + i }));
      return { ...d, transacoes: [...d.transacoes, ...novas] };
    });
  }

  /** Repete todo mês a partir da data informada ou de hoje, já lançando o que venceu. */
  registrarMensal({ data, ...resto }: NovaTransacao, dia = hoje()): Promise<void> {
    return this.alterar((d) => {
      const recorrencias = d.recorrencias ?? [];
      const nova = { ...resto, id: proximoId(recorrencias), inicio: data ?? dia, lancadas: 0 };
      return lancarVencidas({ ...d, recorrencias: [...recorrencias, nova] }, dia);
    });
  }

  /** Chamado ao abrir o app e quando o dia vira. Pode repetir: cada data é lançada uma vez só. */
  lancarRecorrencias(dia: string): Promise<void> {
    return this.alterar((d) => lancarVencidas(d, dia));
  }

  /**
   * Muda a repetição daqui para a frente; o que já foi lançado fica como está.
   * `data` é a nova próxima data, ou null para manter a atual.
   */
  editarRecorrencia(id: number, { data, ...resto }: NovaTransacao, dia: string): Promise<void> {
    return this.alterar((d) => {
      const agenda = data ? { inicio: data, lancadas: 0 } : {};
      const recorrencias = d.recorrencias?.map((r) => (r.id === id ? { ...r, ...resto, ...agenda } : r));
      return lancarVencidas({ ...d, recorrencias }, dia);
    });
  }

  /** Para de repetir. As transações já lançadas continuam. */
  excluirRecorrencia(id: number): Promise<void> {
    return this.alterar((d) => ({ ...d, recorrencias: d.recorrencias?.filter((r) => r.id !== id) }));
  }

  /**
   * Numa parcela, valor e data mudam só nela, e o total da compra acompanha;
   * tipo e descrição mudam em todas. Apagar a data equivale a hoje, menos nas
   * transações antigas que já não tinham.
   */
  editar(id: number, nova: NovaTransacao): Promise<void> {
    return this.alterar((d) => {
      const alvo = d.transacoes.find((t) => t.id === id);
      if (!alvo) return d;
      const compra = new Set(parcelasDaCompra(d.transacoes, alvo));
      const { tipo, descricao, centavos } = nova;
      const data = nova.data ?? (alvo.data === null ? null : hoje());
      return {
        ...d,
        transacoes: d.transacoes.map((t) => {
          if (!compra.has(t)) return t;
          const parcela = t.parcela && { ...t.parcela, centavosTotal: t.parcela.centavosTotal + centavos - alvo.centavos };
          return { ...t, tipo, descricao, ...(parcela && { parcela }), ...(t === alvo && { centavos, data }) };
        }),
      };
    });
  }

  excluir(id: number): Promise<void> {
    return this.alterar((d) => ({ ...d, transacoes: d.transacoes.filter((t) => t.id !== id) }));
  }

  /** Exclui a transação e as outras parcelas da mesma compra. */
  excluirCompra(id: number): Promise<void> {
    return this.alterar((d) => {
      const alvo = d.transacoes.find((t) => t.id === id);
      if (!alvo) return d;
      const compra = new Set(parcelasDaCompra(d.transacoes, alvo));
      return { ...d, transacoes: d.transacoes.filter((t) => !compra.has(t)) };
    });
  }

  private alterar(mudar: (d: DadosFinancas) => DadosFinancas): Promise<void> {
    const gravacao = this.fila.then(async () => {
      const novo = mudar(this.dados);
      if (novo === this.dados) return;
      await this.storage.set(CHAVE, novo);
      this.dados = novo;
      for (const fn of this.ouvintes) fn();
    });
    this.fila = gravacao.catch(() => {}); // uma falha não trava as próximas
    return gravacao;
  }
}
