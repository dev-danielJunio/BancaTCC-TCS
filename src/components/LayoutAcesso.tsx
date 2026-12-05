import type { ReactNode } from 'react';

export default function LayoutAcesso({ children }: { children: ReactNode }) {
  return (
    <main className="acesso">
      <div className="acesso-marca">
        <div>
          <div className="acesso-logo" aria-hidden="true">BT</div>
          <p className="acesso-nome">BancaTCC</p>
          <p className="acesso-descricao">Acompanhe seu TCC, do envio do PDF à avaliação da banca.</p>
        </div>
      </div>
      <section className="acesso-conteudo">{children}</section>
    </main>
  );
}
