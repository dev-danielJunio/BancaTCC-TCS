import type { ResultadoBanca } from './Banca';
import type { MembroBanca } from './MembroBanca';

export interface Avaliacao {
  id: number;
  membroBancaId: number;
  nota: number;
  parecer: string;
  exige_correcoes: boolean;
  registrada_em: string;
}

export function calcularResultado(membros: MembroBanca[], avaliacoes: Avaliacao[]) {
  const titulares = membros.filter((membro) => membro.papel !== 'SUPLENTE');
  if (titulares.length === 0) return null;

  let somaEmCentavos = 0;
  for (const membro of titulares) {
    const avaliacao = avaliacoes.find((item) => item.membroBancaId === membro.id);
    if (!avaliacao) return null;
    somaEmCentavos += Math.round(avaliacao.nota * 100);
  }

  const media = somaEmCentavos / (100 * titulares.length);
  const exigeCorrecoes = membros.some((membro) =>
    avaliacoes.some((avaliacao) => avaliacao.membroBancaId === membro.id && avaliacao.exige_correcoes));
  let resultado: ResultadoBanca = 'APROVADO';
  if (somaEmCentavos < 600 * titulares.length) resultado = 'REPROVADO';
  else if (exigeCorrecoes) resultado = 'APROVADO_COM_RESSALVAS';
  return { notaFinal: media, resultado };
}

export function mostrarNota(nota: number) {
  return nota.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}
