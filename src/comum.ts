import { useEffect, useState, useSyncExternalStore } from 'react';
import { hoje, type Livro, type Transacao } from './livro';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatar = (centavos: number) => moeda.format(centavos / 100);
export const nomeDa = (t: Pick<Transacao, 'tipo' | 'descricao'>) => t.descricao ?? (t.tipo === 'entrada' ? 'Entrada' : 'Saída');
export const detalheParcela = ({ parcela: p }: Transacao) =>
  p && `Parcela ${p.numero}/${p.de} · Total ${formatar(p.centavosTotal)}`;
/** Centavos no formato aceito pelos campos de valor: 123456 → '1234,56'. */
export const paraCampo = (centavos: number) => (centavos / 100).toFixed(2).replace('.', ',');
const mesPorExtenso = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
/** '2027-01' → 'Janeiro de 2027'. */
export const nomeDoMes = (mes: string) => {
  const nome = mesPorExtenso.format(new Date(`${mes}-01T12:00`));
  return nome[0].toUpperCase() + nome.slice(1);
};
export const formatarData = (data: string) => data.split('-').reverse().join('/');

/** Evita envio duplicado e mostra uma mensagem se a gravação falhar. */
export function useEnvio() {
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const enviar = async (gravar: () => Promise<void>) => {
    setErro(null);
    setSalvando(true);
    try {
      await gravar();
    } catch {
      setErro('Não foi possível salvar. Tente de novo.');
    } finally {
      setSalvando(false);
    }
  };
  return { erro, setErro, salvando, enviar };
}

export interface LivroProps {
  livro: Livro;
}

/** Data de hoje, atualizada se o dia virar com o app aberto ou em segundo plano. */
function useHoje(): string {
  const [dia, setDia] = useState(hoje);
  useEffect(() => {
    const atualizar = () => setDia(hoje());
    const timer = setInterval(atualizar, 60_000);
    document.addEventListener('visibilitychange', atualizar);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', atualizar);
    };
  }, []);
  return dia;
}

/** Data de hoje; ao abrir e quando o dia vira, lança as recorrências que venceram. */
export function useDia(livro: Livro): string {
  const dia = useHoje();
  useEffect(() => {
    // Se a gravação falhar, tenta de novo na próxima abertura.
    livro.lancarRecorrencias(dia).catch(() => {});
  }, [livro, dia]);
  return dia;
}

export const useDados = (livro: Livro) => useSyncExternalStore(livro.observar, livro.atual);
