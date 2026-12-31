import { useState, useSyncExternalStore } from 'react';
import type { Livro, Transacao } from './livro';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatar = (centavos: number) => moeda.format(centavos / 100);
export const nomeDa = (t: Transacao) => t.descricao ?? (t.tipo === 'entrada' ? 'Entrada' : 'Saída');
export const detalheParcela = ({ parcela: p }: Transacao) =>
  p && `Parcela ${p.numero}/${p.de} · Total ${formatar(p.centavosTotal)}`;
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

export const useDados = (livro: Livro) => useSyncExternalStore(livro.observar, livro.atual);
