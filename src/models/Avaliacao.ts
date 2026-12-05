export interface Avaliacao {
  id: number;
  membroBancaId: number;
  nota: number;
  parecer: string;
  exige_correcoes: boolean;
  registrada_em: string;
}

export function mostrarNota(nota: number) {
  return nota.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}
