/**
 * Playground: roda a extensão sozinha, sem o app Auctoritas.
 * Imita a tela principal (card à esquerda, painel à direita) e guarda os dados
 * no localStorage deste endereço. Não vai para dist/.
 */
import type { ExtensionContext, ExtensionStorage } from 'auctoritas';
import { ArrowLeft } from 'lucide-react';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createTestEnv } from '../sdk/testing';
import extensao from '../src/index';
import './app.css';

const PREFIXO = `playground.${extensao.manifest.id}.`;

const storage: ExtensionStorage = {
  get: async (key, fallback) => {
    const json = localStorage.getItem(PREFIXO + key);
    return json == null ? fallback : JSON.parse(json);
  },
  set: async (key, value) => localStorage.setItem(PREFIXO + key, JSON.stringify(value)),
  remove: async (key) => localStorage.removeItem(PREFIXO + key),
};

function limparDados() {
  if (!confirm('Apagar os dados do playground? O app não é afetado.')) return;
  for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIXO)) localStorage.removeItem(key);
  location.reload();
}

const env = createTestEnv();
let ctx!: ExtensionContext;
await env.activate({
  ...extensao,
  activate(base) {
    ctx = { ...base, storage, log: (...args) => console.log(`[ext:${base.manifest.id}]`, ...args) };
    return extensao.activate(ctx);
  },
});

function Playground() {
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const { homeCards } = env.contributions;
  const painel = homeCards.find((c) => c.item.id === abertoId)?.item.panel;

  return (
    <div className={`tasks-layout${painel ? ' panel-open' : ''}`}>
      <section className="list-pane">
        <header className="topbar">
          <span className="muted" style={{ flex: 1 }}>
            Playground · {extensao.manifest.name} v{extensao.manifest.version}
          </span>
          <button className="btn ghost" onClick={limparDados}>
            Limpar dados
          </button>
        </header>
        {homeCards.map(({ item }) => (
          <section key={item.id} className="settings-card home-card" aria-label={item.title}>
            <h2>{item.title}</h2>
            <item.component
              ctx={ctx}
              panelOpen={abertoId === item.id}
              openPanel={() => item.panel && setAbertoId(item.id)}
            />
          </section>
        ))}
      </section>
      <section className="panel-pane">
        {painel ? (
          <div className="settings">
            <header className="editor-head">
              <button className="icon-btn" aria-label="Voltar" onClick={() => setAbertoId(null)}>
                <ArrowLeft size={22} />
              </button>
              <h2 className="editor-heading visible">{painel.title}</h2>
            </header>
            <div className="editor-body">
              <painel.component ctx={ctx} />
            </div>
          </div>
        ) : (
          <div className="panel-placeholder muted">O painel da extensão abre aqui.</div>
        )}
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Playground />
  </StrictMode>,
);
