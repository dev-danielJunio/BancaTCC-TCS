import type { Banca } from '../models/Banca';
import type { Sala } from '../models/Sala';

interface LocalDaBancaProps {
  banca: Banca;
  salas: Sala[];
}

export default function LocalDaBanca({ banca, salas }: LocalDaBancaProps) {
  const sala = salas.find((item) => item.id === banca.salaId);
  return (
    <div className="mb-2">
      {sala && <div>Local: {sala.nome} · Bloco {sala.bloco}</div>}
      {banca.linkRemoto && <a href={banca.linkRemoto} target="_blank" rel="noreferrer">Entrar na banca remota</a>}
    </div>
  );
}
