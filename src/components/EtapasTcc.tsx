import type { Banca } from '../models/Banca';
import type { Tcc } from '../models/Tcc';

const etapas = ['Pré-banca', 'Solicitação', 'Defesa', 'Resultado'];

function etapaAtual(tcc: Tcc, banca?: Banca) {
  if (banca?.status === 'REALIZADA' || banca?.resultado) return 3;
  if (banca?.status === 'CONFIRMADA') return 2;
  if (banca || tcc.status === 'APTO_BANCA') return 1;
  return 0;
}

export default function EtapasTcc({ tcc, banca }: { tcc: Tcc; banca?: Banca }) {
  const atual = etapaAtual(tcc, banca);
  return (
    <ol className="etapas-tcc" aria-label="Etapas do TCC">
      {etapas.map((etapa, indice) => (
        <li key={etapa} aria-current={indice === atual ? 'step' : undefined}
          className={indice < atual ? 'etapa-concluida' : undefined}>
          <span className="etapa-indicador" aria-hidden="true">{indice < atual ? '✓' : indice + 1}</span>
          <span>{etapa}</span>
        </li>
      ))}
    </ol>
  );
}
