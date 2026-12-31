import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestEnv } from '../sdk/testing';
import financas from '../src/index';
import { agruparHistorico, dividir, lerValor, Livro, porData, proximaData, resumoDoMes, saldoAtual, somarMeses, VAZIO } from '../src/livro';

describe('controle financeiro', () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 30), toFake: ['Date'] }));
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
    expect(saldoAtual(livro.atual(), '2027-12-31')).toBe(-10000);
    expect(avisos).toBe(1); // gravadas juntas: ou todas, ou nenhuma
  });

  it('só conta transações com data futura quando a data chega', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    await livro.definirValorInicial(10000);
    await livro.registrar({ tipo: 'saida', centavos: 3000, data: '2027-01-31', descricao: null }, 3);
    await livro.registrar({ tipo: 'entrada', centavos: 50, data: null, descricao: null });
    const saldos = ['2027-01-30', '2027-01-31', '2027-02-27', '2027-02-28', '2027-03-31'];
    expect(saldos.map((dia) => saldoAtual(livro.atual(), dia))).toEqual([10050, 9050, 9050, 8050, 7050]);
  });

  it('lança a recorrência quando a data chega, uma vez por mês, mesmo com o app fechado', async () => {
    const { storage } = await createTestEnv().activate(financas);
    let livro = await Livro.abrir(storage);
    const datas = () => livro.atual().transacoes.map((t) => t.data);
    const salario = { tipo: 'entrada', centavos: 500000, data: '2027-01-31', descricao: 'Salário' } as const;
    await livro.registrarMensal(salario, '2026-12-31');
    expect(datas()).toEqual([]);
    expect(proximaData(livro.atual().recorrencias![0])).toBe('2027-01-31');

    // O card e o painel podem pedir o lançamento ao mesmo tempo.
    await Promise.all([livro.lancarRecorrencias('2027-01-31'), livro.lancarRecorrencias('2027-01-31')]);
    expect(livro.atual().transacoes).toEqual([{ ...salario, id: 1, mensal: true }]);

    livro = await Livro.abrir(storage);
    await livro.lancarRecorrencias('2027-04-29');
    expect(datas()).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
    expect(saldoAtual(livro.atual(), '2027-04-29')).toBe(1500000);

    // Um mês excluído não volta, e parar mantém o que já foi lançado.
    await livro.excluir(3);
    await livro.lancarRecorrencias('2027-04-29');
    expect(datas()).toEqual(['2027-01-31', '2027-02-28']);
    await livro.excluirRecorrencia(1);
    await livro.lancarRecorrencias('2028-01-01');
    expect(datas()).toEqual(['2027-01-31', '2027-02-28']);
  });

  it('recorrência sem data começa hoje, e com data passada lança os meses vencidos em ordem', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    const t = { tipo: 'saida', centavos: 100, descricao: null } as const;
    await livro.registrarMensal({ ...t, data: null }, '2027-03-10');
    await livro.registrarMensal({ ...t, data: '2027-01-05' }, '2027-03-10');
    expect(livro.atual().transacoes.map((x) => x.data)).toEqual(['2027-03-10', '2027-01-05', '2027-02-05', '2027-03-05']);
    await livro.lancarRecorrencias('2027-04-10');
    expect(livro.atual().transacoes.slice(4).map((x) => x.data)).toEqual(['2027-04-05', '2027-04-10']);
  });

  it('ordena por data, qualquer que seja a ordem de registro', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    const t = { tipo: 'saida', centavos: 300, descricao: null } as const;
    await livro.registrar({ ...t, data: '2027-01-10' }, 2); // 1 e 2
    await livro.registrarMensal({ ...t, data: '2026-11-05' }); // 3 e 4
    await livro.registrar({ ...t, data: '2027-01-10' }); // 5
    await livro.registrar({ ...t, data: null }); // 6
    const antiga = { ...t, id: 7, data: null }; // salva sem data na 1.0.0
    expect(porData([antiga, ...livro.atual().transacoes]).map((x) => [x.id, x.data])).toEqual([
      [2, '2027-02-10'], [5, '2027-01-10'], [1, '2027-01-10'], [6, '2026-12-31'],
      [4, '2026-12-05'], [3, '2026-11-05'], [7, null],
    ]);
  });

  it('edita uma transação sem mexer nas outras', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    const t = { tipo: 'saida', centavos: 300, data: '2026-12-01', descricao: 'Pao' } as const;
    await livro.registrar(t);
    await livro.registrar(t);
    await livro.editar(1, { tipo: 'entrada', centavos: 500, data: '2026-12-02', descricao: 'Pão' });
    await livro.editar(99, t); // não existe mais: nada muda
    expect(livro.atual().transacoes).toEqual([
      { id: 1, tipo: 'entrada', centavos: 500, data: '2026-12-02', descricao: 'Pão' },
      { ...t, id: 2 },
    ]);
    await livro.editar(2, { ...t, data: null });
    expect(livro.atual().transacoes[1].data).toBe('2026-12-31');
  });

  it('mantém sem data uma transação antiga editada sem informar a data', async () => {
    const { storage } = await createTestEnv().activate(financas);
    const antiga = { id: 1, tipo: 'saida', centavos: 100, data: null, descricao: null } as const;
    await storage.set('dados', { v: 1, valorInicial: 0, transacoes: [antiga] });
    const livro = await Livro.abrir(storage);
    await livro.editar(1, { ...antiga, centavos: 200 });
    expect(livro.atual().transacoes[0]).toMatchObject({ centavos: 200, data: null });
  });

  it('ao editar uma parcela, muda valor e data só nela e o resto em todas', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    await livro.registrar({ tipo: 'saida', centavos: 9000, data: '2026-12-10', descricao: 'Tenis' }, 3);
    await livro.registrar({ tipo: 'saida', centavos: 200, data: '2026-12-10', descricao: 'Outra' }, 2);
    await livro.editar(2, { tipo: 'saida', centavos: 2500, data: '2027-01-15', descricao: 'Tênis' });
    const { transacoes } = livro.atual();
    expect(transacoes.slice(0, 3).map((t) => [t.descricao, t.centavos, t.data, t.parcela?.centavosTotal])).toEqual([
      ['Tênis', 3000, '2026-12-10', 8500], ['Tênis', 2500, '2027-01-15', 8500], ['Tênis', 3000, '2027-02-10', 8500],
    ]);
    expect(transacoes[3]).toMatchObject({ descricao: 'Outra', parcela: { centavosTotal: 200 } });
  });

  it('edita a repetição só daqui para a frente', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    const lancadas = () => livro.atual().transacoes.map((t) => [t.data, t.centavos]);
    await livro.registrarMensal({ tipo: 'entrada', centavos: 100, data: '2027-01-31', descricao: null }, '2027-01-31');
    await livro.editarRecorrencia(1, { tipo: 'entrada', centavos: 200, data: null, descricao: 'Salário' }, '2027-02-01');
    expect(lancadas()).toEqual([['2027-01-31', 100]]);

    // Sem mudar a data, o dia 31 volta depois de fevereiro.
    await livro.lancarRecorrencias('2027-03-31');
    expect(lancadas()).toEqual([['2027-01-31', 100], ['2027-02-28', 200], ['2027-03-31', 200]]);

    await livro.editarRecorrencia(1, { tipo: 'entrada', centavos: 300, data: '2027-04-05', descricao: 'Salário' }, '2027-04-01');
    expect(livro.atual().transacoes).toHaveLength(3);
    await livro.lancarRecorrencias('2027-05-05');
    expect(lancadas().slice(3)).toEqual([['2027-04-05', 300], ['2027-05-05', 300]]);
  });

  it('resume o mês e agrupa o histórico, separando o que é futuro', () => {
    const t = (id: number, tipo: 'entrada' | 'saida', data: string | null) => ({ id, tipo, centavos: id * 100, data, descricao: null });
    const lista = [
      t(1, 'entrada', '2026-12-01'), t(2, 'saida', '2026-12-15'), t(3, 'saida', '2026-12-20'),
      t(4, 'entrada', '2026-10-05'), t(5, 'saida', null), t(6, 'saida', '2027-01-01'),
    ];
    expect(resumoDoMes(lista, '2026-12', '2026-12-15')).toEqual({ entradas: 100, saidas: 200 });
    expect(resumoDoMes(lista, '2026-12', '2026-12-31')).toEqual({ entradas: 100, saidas: 500 });
    expect(resumoDoMes(lista, '2026-11', '2026-12-31')).toEqual({ entradas: 0, saidas: 0 });

    const { futuras, meses, semData } = agruparHistorico(lista, '2026-12-15');
    expect(futuras.map((x) => x.id)).toEqual([6, 3]);
    expect(meses.map((m) => [m.mes, m.itens.map((x) => x.id)])).toEqual([['2026-12', [2, 1]], ['2026-10', [4]]]);
    expect(semData.map((x) => x.id)).toEqual([5]);
  });

  it('exclui todas as parcelas só da compra escolhida', async () => {
    const livro = await Livro.abrir((await createTestEnv().activate(financas)).storage);
    const t = { tipo: 'saida', centavos: 300, data: '2026-01-10', descricao: 'Igual' } as const;
    const ids = () => livro.atual().transacoes.map((x) => x.id);
    await livro.registrar(t, 3); // 1 a 3
    await livro.registrar(t, 3); // 4 a 6
    await livro.registrar(t); // 7, sem parcelar
    await livro.excluir(5);
    await livro.excluirCompra(6);
    expect(ids()).toEqual([1, 2, 3, 7]);
    await livro.excluirCompra(7);
    expect(ids()).toEqual([1, 2, 3]);

    // Os ids livres são reaproveitados, sem misturar as compras.
    await livro.excluir(3);
    await livro.registrar(t, 2); // 3 e 4
    await livro.excluirCompra(1);
    expect(ids()).toEqual([3, 4]);
  });

  it('sem data, parcela a partir de hoje', async () => {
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
    expect(saldoAtual(dados, '2027-12-31')).toBe(7460);
    expect(dados.transacoes).toEqual([
      { id: 1, tipo: 'entrada', centavos: 10, data: '2026-12-30', descricao: 'Troco' },
      { id: 2, tipo: 'saida', centavos: 2550, data: '2026-12-31', descricao: null }, // sem data: hoje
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
    expect(saldoAtual(livro.atual(), '2027-12-31')).toBe(9600);

    // Mudar o valor inicial mantém as transações.
    await livro.definirValorInicial(20000);
    expect(saldoAtual(livro.atual(), '2027-12-31')).toBe(19600);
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
