import { temConflitoDeSala } from './Banca';
import type { Banca } from './Banca';
import type { Disponibilidade } from './Disponibilidade';
import type { MembroBanca } from './MembroBanca';

export function motivoHorarioBloqueado(
  horario: string, duracao: number, fimDoPeriodo: string, salaId: number | null,
  professores: number[], intervalos: Disponibilidade[], bancas: Banca[], membros: MembroBanca[], agora: number,
) {
  const inicio = Date.parse(horario);
  const fim = inicio + duracao * 60_000;
  if (inicio <= agora) return 'Esse horário já passou.';
  if (fim > Date.parse(fimDoPeriodo + 'T23:59:59')) return 'A banca terminaria fora do período de agendamento.';

  if (temConflitoDeSala(bancas, salaId, horario, duracao)) return 'A sala já está ocupada nesse horário.';

  for (const professorId of professores) {
    const cadastrados = intervalos.filter((item) => item.professorId === professorId);
    const dentroDoIntervalo = cadastrados.some((item) => Date.parse(item.inicio) <= inicio && Date.parse(item.fim) >= fim);
    if (cadastrados.length && !dentroDoIntervalo) return 'Fora da disponibilidade de um dos professores.';
  }

  const professorOcupado = bancas.some((banca) => {
    if (banca.status === 'CANCELADA') return false;
    const participa = membros.some((membro) => membro.bancaId === banca.id && professores.includes(membro.professorId));
    const outroInicio = Date.parse(banca.dataHoraInicio);
    const outroFim = outroInicio + banca.duracaoMinutos * 60_000;
    return participa && inicio < outroFim && fim > outroInicio;
  });
  return professorOcupado ? 'Um dos professores já participa de outra banca nesse horário.' : '';
}
