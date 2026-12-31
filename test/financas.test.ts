import { describe, expect, it } from 'vitest';
import { createTestEnv } from '../sdk/testing';
import financas from '../src/index';
import { lerValor, Livro, saldoAtual, VAZIO } from '../src/livro';

describe('controle financeiro', () => {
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
