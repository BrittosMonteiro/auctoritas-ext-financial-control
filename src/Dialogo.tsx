import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useEnvio } from './comum';

interface DialogoProps {
  titulo: string;
  /** Tocar fora fecha? Desligado em formulários, para não perder o que foi digitado. */
  fecharFora?: boolean;
  onFechar(): void;
  children(fechar: () => void): ReactNode;
}

export function Dialogo({ titulo, fecharFora = false, onFechar, children }: DialogoProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const fechar = () => ref.current?.close(); // devolve o foco e chama onFechar

  // showModal prende o foco no diálogo e fecha com Esc.
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="ext-financas-dialogo"
      aria-labelledby={tituloId}
      onClose={onFechar}
      onClick={(e) => fecharFora && e.target === ref.current && fechar()}
    >
      <div>
        <h3 id={tituloId}>{titulo}</h3>
        {children(fechar)}
      </div>
    </dialog>
  );
}

interface DialogoConfirmarProps {
  titulo: string;
  children: ReactNode;
  acoes: { texto: string; executar(): Promise<void> }[];
  onFechar(): void;
}

export function DialogoConfirmar({ titulo, children, acoes, onFechar }: DialogoConfirmarProps) {
  const { erro, salvando, enviar } = useEnvio();
  return (
    <Dialogo titulo={titulo} fecharFora onFechar={onFechar}>
      {(fechar) => (
        <>
          {children}
          {erro && <p className="error" role="alert">{erro}</p>}
          <div className="ext-financas-dialogo-acoes">
            <button className="btn ghost" onClick={fechar}>
              Cancelar
            </button>
            {acoes.map(({ texto, executar }) => (
              <button
                key={texto}
                className="btn danger-solid"
                disabled={salvando}
                onClick={() =>
                  enviar(async () => {
                    await executar();
                    fechar();
                  })
                }
              >
                {texto}
              </button>
            ))}
          </div>
        </>
      )}
    </Dialogo>
  );
}
