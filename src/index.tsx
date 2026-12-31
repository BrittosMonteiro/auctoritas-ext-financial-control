import { defineExtension } from 'auctoritas';
import { CardFinancas } from './CardFinancas';
import { Historico } from './Historico';
import { Livro } from './livro';
import meta from '../extension.json';
import './financas.css';

export default defineExtension({
  // Manifesto vem do extension.json (fonte única: build, catálogo e app leem dele).
  manifest: { id: meta.id, name: meta.name, version: meta.version, description: meta.description, author: meta.author, apiVersion: 1 },

  async activate(ctx) {
    if (!ctx.contribute.homeCard)
      throw new Error('Atualize o Auctoritas para a versão 0.5.0 ou mais nova.');

    const livro = await Livro.abrir(ctx.storage);
    ctx.contribute.homeCard({
      id: 'resumo',
      title: 'Controle financeiro',
      component: (props) => <CardFinancas livro={livro} {...props} />,
      panel: { title: 'Histórico de transações', component: () => <Historico livro={livro} /> },
    });
  },
});
