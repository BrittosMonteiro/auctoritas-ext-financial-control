import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestEnv } from '../sdk/testing';
import financas from '../src/index';
import { dividir, lerValor, Livro, saldoAtual, somarMeses, VAZIO } from '../src/livro';

describe('controle financeiro', () => {
  afterEach(() => vi.useRealTimers());

  it('divide o total sem perder centavos', () => {
    expect(dividir(10000, 4)).toEqual([2500, 2500, 2500, 2500]);
    expect(dividir(10000, 3)).toEqual([3334, 3333, 3333]);
    for (let n = 1; n <= 24; n++) expect(dividir(12345, n).reduce((a, b) => a + b)).toBe(12345);
  });

  it('soma meses sem pular os mais curtos', () => {
    const datas = (inicio: string, n: number) => Array.from({ length: n }, (_, i) => somarMeses(inicio, i));
    expect(datas('2026-12-31', 5)).toEqual(['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
    expect(somarMeses('2027-01-31', 13)).toBe('2028-02-29');
    expect(somarMeses('2026-01-15', 23)).toBe('2027-12-15');
  });

  it('cria uma transação por parcela, a partir da data informada', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    let avisos = 0;
    livro.observar(() => avisos++);
    await livro.registrar({ tipo: 'saida', centavos: 10000, data: '2026-11-10', descricao: 'Tênis' }, 3);
    const comum = { tipo: 'saida', descricao: 'Tênis' };
    expect(livro.atual().transacoes).toEqual([
      { ...comum, id: 1, centavos: 3334, data: '2026-11-10', parcela: { numero: 1, de: 3, centavosTotal: 10000 } },
      { ...comum, id: 2, centavos: 3333, data: '2026-12-10', parcela: { numero: 2, de: 3, centavosTotal: 10000 } },
      { ...comum, id: 3, centavos: 3333, data: '2027-01-10', parcela: { numero: 3, de: 3, centavosTotal: 10000 } },
    ]);
    expect(saldoAtual(livro.atual())).toBe(-10000);
    expect(avisos).toBe(1); // gravadas juntas: ou todas, ou nenhuma
  });

  it('sem data, parcela a partir de hoje', async () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 30), toFake: ['Date'] });
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    await livro.registrar({ tipo: 'entrada', centavos: 200, data: null, descricao: null }, 2);
    expect(livro.atual().transacoes.map((t) => t.data)).toEqual(['2026-12-31', '2027-01-31']);
  });

  it('recusa parcelamento inválido sem travar as próximas gravações', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    const t = { tipo: 'saida', centavos: 100, data: null, descricao: null } as const;
    for (const n of [0, 1.5, 25]) await expect(livro.registrar(t, n)).rejects.toThrow('Parcelamento inválido');
    await expect(livro.registrar({ ...t, centavos: 1 }, 2)).rejects.toThrow('Parcelamento inválido');
    await livro.registrar(t, 24);
    expect(livro.atual().transacoes).toHaveLength(24);
  });

  it('lê valores digitados em centavos', () => {
    const casos: [string, number | null][] = [
      ['1234', 123400], ['1234,5', 123450], ['1.234,56', 123456], ['1.000', 100000],
      ['12.50', 1250], [' R$ 10,00 ', 1000], ['0', 0], ['0,29', 29],
      ['', null], ['abc', null], ['-5', null], ['1,234', null], ['1.23,4', null],
    ];
    for (const [texto, centavos] of casos) expect(lerValor(texto), texto).toBe(centavos);
  });

  it('contribui com o card da tela principal e o painel do histórico', async () => {
    const env = createTestEnv();
    await env.activate(financas);
    expect(env.contributions.homeCards).toHaveLength(1);
    expect(env.contributions.homeCards[0].item.panel?.title).toBe('Histórico de transações');
  });

  it('pede para atualizar um app sem homeCard', async () => {
    const env = createTestEnv();
    const ctx = await env.activate(financas);
    const antigo = { ...ctx, contribute: { ...ctx.contribute, homeCard: undefined } } as unknown as typeof ctx;
    await expect(financas.activate(antigo)).rejects.toThrow('Atualize o Auctoritas');
  });

  it('soma e subtrai do valor inicial e mantém os dados ao abrir de novo', async () => {
    const { storage } = await createTestEnv().activate(financas);
    const livro = await Livro.abrir(storage);
    await livro.definirValorInicial(10000);
    await livro.registrar({ tipo: 'entrada', centavos: 10, data: '2026-12-30', descricao: 'Troco' });
    await livro.registrar({ tipo: 'saida', centavos: 2550, data: null, descricao: null });
    const dados = livro.atual();
    expect(saldoAtual(dados)).toBe(7460);
    expect(dados.transacoes).toEqual([
      { id: 1, tipo: 'entrada', centavos: 10, data: '2026-12-30', descricao: 'Troco' },
      { id: 2, tipo: 'saida', centavos: 2550, data: null, descricao: null },
    ]);

    expect((await Livro.abrir(storage)).atual()).toEqual(dados);
  });

  it('exclui só a transação escolhida e recalcula o valor atual, inclusive ao mudar o valor inicial', async () => {
    const { storage } = await createTestEnv().activate(financas);
    const livro = await Livro.abrir(storage);
    await livro.definirValorInicial(10000);
    for (const centavos of [100, 200, 300])
      await livro.registrar({ tipo: 'saida', centavos, data: null, descricao: null });
    await livro.excluir(2);
    expect(livro.atual().transacoes.map((t) => t.centavos)).toEqual([100, 300]);
    expect(saldoAtual(livro.atual())).toBe(9600);

    // Mudar o valor inicial mantém as transações.
    await livro.definirValorInicial(20000);
    expect(saldoAtual(livro.atual())).toBe(19600);
    expect(await storage.get('dados', VAZIO)).toEqual(livro.atual());
  });

  it('avisa o card e o painel, e não perde alterações simultâneas', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    let avisos = 0;
    const parar = livro.observar(() => avisos++);
    const t = { tipo: 'entrada', centavos: 100, data: null, descricao: null } as const;
    await Promise.all([livro.definirValorInicial(0), livro.registrar(t), livro.registrar(t), livro.excluir(1)]);
    expect(livro.atual().transacoes.map((x) => x.id)).toEqual([2]);
    expect(avisos).toBe(4);
    parar();
    await livro.registrar(t);
    expect(avisos).toBe(4);
  });
});
